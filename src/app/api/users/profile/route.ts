import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/lib/auth-guard";
import { rateLimiter } from "@/lib/rate-limit";
import {
  getUserById,
  updateUser,
} from "@/app/api/users/services/users.service";

const UpdateProfileSchema = z.object({
  firstName: z.string().max(50).optional().nullable(),
  lastName: z.string().max(50).optional().nullable(),
  gender: z.enum(["M", "F", "O"]).optional().nullable(),
  phone: z
    .string()
    .max(20)
    .regex(/^[0-9+\-\s()]*$/, "Invalid phone number format")
    .optional()
    .nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);

    const user = await getUserById(payload.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json({ data: userWithoutPassword });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("GET /api/users/profile error:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown_ip";
  const isAllowed = rateLimiter.limit(`update_profile_${ip}`, {
    limit: 10,
    windowMs: 60 * 1000,
  });

  if (!isAllowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const payload = await verifyAuth(request);

    const body = await request.json();
    const parsed = UpdateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const updated = await updateUser(payload.userId, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userWithoutPassword } = updated;
    return NextResponse.json({ data: userWithoutPassword });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("PATCH /api/users/profile error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
