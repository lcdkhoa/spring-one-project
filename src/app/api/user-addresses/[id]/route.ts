import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/lib/auth-guard";
import { rateLimiter } from "@/lib/rate-limit";
import {
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/app/api/users/services/user-addresses.service";

const UpdateAddressSchema = z.object({
  recipientName: z.string().min(1).max(100).optional(),
  phone: z.string().min(1).max(20).optional(),
  addressLine: z.string().min(1).optional(),
  district: z.string().max(100).optional().nullable(),
  province: z.string().max(100).optional().nullable(),
  isDefault: z.boolean().optional(),
});

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  const ip = request.headers.get("x-forwarded-for") || "unknown_ip";
  const isAllowed = rateLimiter.limit(`update_address_${ip}`, {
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

    const address = await getAddressById(id);
    if (!address) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }
    // Ownership check — users can only modify their own addresses
    if (address.userId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = UpdateAddressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { isDefault, ...otherFields } = parsed.data;

    let updated;

    if (isDefault === true) {
      // Atomically clear other defaults and set this address as default
      await setDefaultAddress(id, payload.userId);
      // Apply any additional field changes alongside the default flag
      if (Object.keys(otherFields).length > 0) {
        updated = await updateAddress(id, otherFields);
      } else {
        updated = await getAddressById(id);
      }
    } else {
      updated = await updateAddress(id, parsed.data);
    }

    return NextResponse.json({ data: updated });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error(`PATCH /api/user-addresses/${id} error:`, error);
    return NextResponse.json(
      { error: "Failed to update address" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  const ip = request.headers.get("x-forwarded-for") || "unknown_ip";
  const isAllowed = rateLimiter.limit(`delete_address_${ip}`, {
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

    const address = await getAddressById(id);
    if (!address) {
      return NextResponse.json({ error: "Address not found" }, { status: 404 });
    }
    // Ownership check — users can only delete their own addresses
    if (address.userId !== payload.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await deleteAddress(id);
    return NextResponse.json({ message: "Address deleted successfully" });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error(`DELETE /api/user-addresses/${id} error:`, error);
    return NextResponse.json(
      { error: "Failed to delete address" },
      { status: 500 }
    );
  }
}
