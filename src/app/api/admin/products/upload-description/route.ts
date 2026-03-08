import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guard";
import { v2 as cloudinary } from "cloudinary";
import { rateLimiter } from "@/lib/rate-limit";
import { Readable } from "stream";
import { randomUUID } from "crypto";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_MD_SIZE_MB = 2;
const ALLOWED_EXTENSIONS = [".md", ".markdown"];

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown_ip";
  const isAllowed = rateLimiter.limit(`upload_desc_${ip}`, {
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
    const file = formData.get("description") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No markdown file provided" },
        { status: 400 }
      );
    }

    const fileName = file.name.toLowerCase();
    const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) =>
      fileName.endsWith(ext)
    );

    if (!hasValidExtension) {
      return NextResponse.json(
        {
          error: `Invalid file type. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_MD_SIZE_MB * 1024 * 1024) {
      return NextResponse.json(
        { error: `File size must be less than ${MAX_MD_SIZE_MB}MB` },
        { status: 400 }
      );
    }

    // Validate content is valid UTF-8 text
    const text = await file.text();
    if (!text.trim()) {
      return NextResponse.json(
        { error: "Markdown file is empty" },
        { status: 400 }
      );
    }

    // Generate UUID as content identifier – matches the UUID column in product_descriptions
    const contentId = randomUUID();

    const publicId = await new Promise<string>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "products/descriptions",
          resource_type: "raw",
          public_id: contentId,
          format: "md",
        },
        (error, result) => {
          if (error || !result)
            return reject(error ?? new Error("Upload failed"));
          resolve(result.public_id);
        }
      );

      // Re-create a readable from the validated text to pipe into Cloudinary
      const buffer = Buffer.from(text, "utf-8");
      const nodeStream = Readable.from(buffer);
      nodeStream.pipe(uploadStream);
    });

    return NextResponse.json({
      data: {
        contentId,
        publicId,
      },
    });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("Admin POST /products/upload-description error:", error);
    return NextResponse.json(
      { error: "Failed to upload description" },
      { status: 500 }
    );
  }
}
