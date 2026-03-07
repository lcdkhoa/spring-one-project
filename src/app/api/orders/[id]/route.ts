import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth-guard";
import { getOrderById } from "../services/orders.service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await verifyAuth(request);
    const { id } = await params;

    const order = await getOrderById(id);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Users can only view their own orders
    if (order.userId !== payload.userId && payload.roleCode !== "admin") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    return NextResponse.json({ data: order });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("GET /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
