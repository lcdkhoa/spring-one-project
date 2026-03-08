import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/lib/auth-guard";
import { rateLimiter } from "@/lib/rate-limit";
import {
  getAddressesByUser,
  createAddress,
  setDefaultAddress,
} from "@/app/api/users/services/user-addresses.service";

const CreateAddressSchema = z.object({
  recipientName: z.string().min(1, "Recipient name is required").max(100),
  phone: z.string().min(1, "Phone is required").max(20),
  addressLine: z.string().min(1, "Address is required"),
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
  const ip = request.headers.get("x-forwarded-for") || "unknown_ip";
  const isAllowed = rateLimiter.limit(`create_address_${ip}`, {
    limit: 20,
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

    const parsed = CreateAddressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { isDefault, ...addressData } = parsed.data;

    // Create address with isDefault=false first to avoid leaving multiple defaults
    const address = await createAddress({
      userId: payload.userId,
      ...addressData,
      isDefault: false,
    });

    // If isDefault requested, atomically clear all others then set this one
    if (isDefault) {
      const defaulted = await setDefaultAddress(address.id, payload.userId);
      return NextResponse.json({ data: defaulted }, { status: 201 });
    }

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
