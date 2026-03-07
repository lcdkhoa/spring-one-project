import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/db";
import { orders } from "@/db/schemas";
import { and, eq, sql, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 20)
    );
    const status = searchParams.get("status");
    const paymentStatus = searchParams.get("paymentStatus");
    const deliveryStatus = searchParams.get("deliveryStatus");

    const conditions = [];
    if (status) conditions.push(eq(orders.status, status));
    if (paymentStatus)
      conditions.push(eq(orders.paymentStatus, paymentStatus));
    if (deliveryStatus)
      conditions.push(eq(orders.deliveryStatus, deliveryStatus));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [orderList, countResult] = await Promise.all([
      db.query.orders.findMany({
        where,
        with: {
          user: true,
          paymentMethod: true,
          items: true,
        },
        limit,
        offset: (page - 1) * limit,
        orderBy: (o, { desc: d }) => [d(o.createdAt)],
      }),
      db
        .select({ count: sql<number>`count(*)` })
        .from(orders)
        .where(where),
    ]);

    const total = Number(countResult[0]?.count || 0);

    return NextResponse.json({
      data: orderList,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("GET /api/admin/orders error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
