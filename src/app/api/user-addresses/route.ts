import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/lib/auth-guard";
import {
  getAddressesByUser,
  createAddress,
} from "@/app/api/users/services/user-addresses.service";

const CreateAddressSchema = z.object({
  recipientName: z.string().min(1).max(100),
  phone: z.string().min(1).max(20),
  addressLine: z.string().min(1),
  district: z.string().max(100).optional().nullable(),
  province: z.string().max(100).optional().nullable(),
  isDefault: z.boolean().optional().default(false),
});

export async function GET(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const addresses = await getAddressesByUser(payload.userId);
    return NextResponse.json({ data: addresses });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("GET /api/user-addresses error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const body = await request.json();

    const parsed = CreateAddressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const address = await createAddress({
      userId: payload.userId,
      ...parsed.data,
    });

    return NextResponse.json({ data: address }, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("POST /api/user-addresses error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
