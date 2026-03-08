import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { Readable } from "stream";
import { verifyAuth } from "@/lib/auth-guard";
import { rateLimiter } from "@/lib/rate-limit";
import { updateUser } from "@/app/api/users/services/users.service";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_AVATAR_SIZE_MB = 5;
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown_ip";
  const isAllowed = rateLimiter.limit(`upload_avatar_${ip}`, {
    limit: 10,
    windowMs: 60 * 60 * 1000,
  });

  if (!isAllowed) {
    return NextResponse.json(
      { error: "Too many upload requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const payload = await verifyAuth(request);

    const formData = await request.formData();
    const imageFile = formData.get("avatar") as File | null;

    if (!imageFile) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
      return NextResponse.json(
        {
          error: `Invalid image type: ${imageFile.type}. Allowed: ${ALLOWED_IMAGE_TYPES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (imageFile.size > MAX_AVATAR_SIZE_MB * 1024 * 1024) {
      return NextResponse.json(
        { error: `Image size must be less than ${MAX_AVATAR_SIZE_MB}MB` },
        { status: 400 }
      );
    }

    const avatarPublicId = await new Promise<string>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "users/avatars",
          resource_type: "image",
          transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }],
        },
        (error, result) => {
          if (error || !result)
            return reject(error ?? new Error("Upload failed"));
          resolve(result.public_id);
        }
      );

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const nodeStream = Readable.fromWeb(imageFile.stream() as any);
      nodeStream.pipe(uploadStream);
    });

    await updateUser(payload.userId, { avatarUrl: avatarPublicId });

    return NextResponse.json({ data: { avatarUrl: avatarPublicId } });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("POST /api/users/profile/upload-avatar error:", error);
    return NextResponse.json(
      { error: "Failed to upload avatar" },
      { status: 500 }
    );
  }
}
