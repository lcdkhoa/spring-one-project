import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guard";
import { v2 as cloudinary } from "cloudinary";
import { rateLimiter } from "@/lib/rate-limit";
import { Readable } from "stream";

// ... Keep cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE_MB = 5;
const MAX_VIDEO_SIZE_MB = 100;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

async function uploadToCloudinary(
  fileStream: ReadableStream,
  mimeType: string,
  folder: string
): Promise<string> {
  const resourceType = mimeType.startsWith("video") ? "video" : "image";

  return new Promise(async (resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error || !result)
          return reject(error ?? new Error("Upload failed"));
        resolve(result.public_id);
      }
    );

    try {
      // Convert Web ReadableStream to Node.js Readable stream
      // Important to use the modern Node stream conversion
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const nodeStream = Readable.fromWeb(fileStream as any);
      nodeStream.pipe(uploadStream);
    } catch (err) {
      reject(err);
    }
  });
}

export async function POST(request: NextRequest) {
  // Rate limit: Max 20 upload attempts per hour per IP
  const ip = request.headers.get("x-forwarded-for") || "unknown_ip";
  const isAllowed = rateLimiter.limit(`upload_${ip}`, {
    limit: 20,
    windowMs: 60 * 60 * 1000,
  });

  if (!isAllowed) {
    return NextResponse.json(
      { error: "Too many upload requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    await requireAdmin(request);

    const formData = await request.formData();
    const imageFiles = formData.getAll("images") as File[];
    const videoFile = formData.get("video") as File | null;

    // Validate image count
    if (imageFiles.length > MAX_IMAGES) {
      return NextResponse.json(
        { error: `Maximum ${MAX_IMAGES} images allowed per product` },
        { status: 400 }
      );
    }

    // Validate image types and sizes
    for (const file of imageFiles) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return NextResponse.json(
          {
            error: `Invalid image type: ${file.type}. Allowed: ${ALLOWED_IMAGE_TYPES.join(", ")}`,
          },
          { status: 400 }
        );
      }
      if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
        return NextResponse.json(
          { error: `Image size must be less than ${MAX_IMAGE_SIZE_MB}MB` },
          { status: 400 }
        );
      }
    }

    // Validate video type and size
    if (videoFile) {
      if (!ALLOWED_VIDEO_TYPES.includes(videoFile.type)) {
        return NextResponse.json(
          {
            error: `Invalid video type: ${videoFile.type}. Allowed: ${ALLOWED_VIDEO_TYPES.join(", ")}`,
          },
          { status: 400 }
        );
      }
      if (videoFile.size > MAX_VIDEO_SIZE_MB * 1024 * 1024) {
        return NextResponse.json(
          { error: `Video size must be less than ${MAX_VIDEO_SIZE_MB}MB` },
          { status: 400 }
        );
      }
    }

    // Upload images
    const imagePublicIds: string[] = [];
    for (const file of imageFiles) {
      // Pass the Web ReadableStream directly to prevent buffering strictly in memory
      const stream = file.stream();
      const publicId = await uploadToCloudinary(
        stream,
        file.type,
        "products/images"
      );
      imagePublicIds.push(publicId);
    }

    // Upload video
    let videoPublicId: string | undefined;
    if (videoFile) {
      const stream = videoFile.stream();
      videoPublicId = await uploadToCloudinary(
        stream,
        videoFile.type,
        "products/videos"
      );
    }

    return NextResponse.json({
      data: {
        imageUrls: imagePublicIds.join(","),
        videoUrl: videoPublicId ?? null,
      },
    });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("Admin POST /products/upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload media" },
      { status: 500 }
    );
  }
}
