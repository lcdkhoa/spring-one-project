import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guard";
import {
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  updateDeliveryStatus,
  updateTrackingInfo,
} from "@/app/api/orders/services/orders.service";

const UpdateOrderSchema = z.object({
  status: z
    .enum(["created", "confirmed", "shipping", "cancelled", "completed"])
    .optional(),
  paymentStatus: z
    .enum(["pending", "paid", "refunded", "cancelled"])
    .optional(),
  deliveryStatus: z
    .enum(["pending", "picked_up", "in_transit", "delivered", "returned"])
    .optional(),
  shippingProvider: z.string().max(50).optional().nullable(),
  trackingCode: z.string().max(100).optional().nullable(),
  estimatedDeliveryDate: z.string().datetime().optional().nullable(),
  note: z.string().max(500).optional().nullable(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await params;

    const order = await getOrderById(id);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ data: order });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("GET /api/admin/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await requireAdmin(request);
    const { id } = await params;
    const body = await request.json();

    const parsed = UpdateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const existing = await getOrderById(id);
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const { status, paymentStatus, deliveryStatus, note, ...trackingData } =
      parsed.data;

    if (status) {
      await updateOrderStatus(id, status, {
        changedBy: payload.userId,
        note: note || undefined,
      });
    }

    if (paymentStatus) {
      await updatePaymentStatus(id, paymentStatus);
    }

    if (deliveryStatus) {
      await updateDeliveryStatus(id, deliveryStatus);
    }

    const hasTrackingUpdate =
      trackingData.shippingProvider !== undefined ||
      trackingData.trackingCode !== undefined ||
      trackingData.estimatedDeliveryDate !== undefined;

    if (hasTrackingUpdate) {
      await updateTrackingInfo(id, {
        shippingProvider: trackingData.shippingProvider ?? undefined,
        trackingCode: trackingData.trackingCode ?? undefined,
        estimatedDeliveryDate: trackingData.estimatedDeliveryDate
          ? new Date(trackingData.estimatedDeliveryDate)
          : undefined,
      });
    }

    const updated = await getOrderById(id);
    return NextResponse.json({ data: updated });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("PATCH /api/admin/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
