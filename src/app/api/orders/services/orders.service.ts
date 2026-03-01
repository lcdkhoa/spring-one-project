import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  orders,
  orderStatusLogs,
  orderItems,
  promotions,
  type NewOrder,
  type NewOrderItem,
} from "@/db/db.schema";

export async function getOrders(
  opts: { limit?: number; offset?: number } = {}
) {
  return db.query.orders.findMany({
    with: { user: true, paymentMethod: true },
    limit: opts.limit ?? 20,
    offset: opts.offset ?? 0,
    orderBy: (o, { desc }) => [desc(o.createdAt)],
  });
}

export async function getOrderById(id: string) {
  return db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: {
      user: true,
      paymentMethod: true,
      promotion: true,
      items: { with: { product: true } },
      statusLogs: { orderBy: (l, { desc }) => [desc(l.changedAt)] },
    },
  });
}

export async function getOrdersByUser(
  userId: string,
  opts: { limit?: number; offset?: number } = {}
) {
  return db.query.orders.findMany({
    where: eq(orders.userId, userId),
    with: {
      paymentMethod: true,
      items: { with: { product: true } },
    },
    limit: opts.limit ?? 20,
    offset: opts.offset ?? 0,
    orderBy: (o, { desc }) => [desc(o.createdAt)],
  });
}

/**
 * Creates an order with its items, writes an initial status log,
 * and increments promotion usage_count if applicable.
 */
export async function createOrder(orderData: NewOrder, items: NewOrderItem[]) {
  return db.transaction(async (tx) => {
    const [order] = await tx.insert(orders).values(orderData).returning();

    const itemsWithOrderId = items.map((item) => ({
      ...item,
      orderId: order.id,
    }));
    await tx.insert(orderItems).values(itemsWithOrderId);

    // Initial status log
    await tx.insert(orderStatusLogs).values({
      orderId: order.id,
      status: order.status,
      note: "Order created",
      changedBy: order.userId,
    });

    // Increment promotion usage
    if (order.promotionId) {
      await tx
        .update(promotions)
        .set({
          usageCount: db.$count(
            promotions,
            eq(promotions.id, order.promotionId)
          ),
        })
        .where(eq(promotions.id, order.promotionId));
    }

    return order;
  });
}

export async function updateOrderStatus(
  id: string,
  status: string,
  opts: { changedBy?: string; note?: string } = {}
) {
  return db.transaction(async (tx) => {
    const [order] = await tx
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();

    await tx.insert(orderStatusLogs).values({
      orderId: id,
      status,
      note: opts.note,
      changedBy: opts.changedBy,
    });

    return order;
  });
}

export async function updatePaymentStatus(
  id: string,
  paymentStatus: string,
  paymentDate?: Date
) {
  const [order] = await db
    .update(orders)
    .set({
      paymentStatus,
      paymentDate: paymentDate ?? new Date(),
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id))
    .returning();
  return order;
}

export async function updateDeliveryStatus(
  id: string,
  deliveryStatus: string,
  deliveryDate?: Date
) {
  const [order] = await db
    .update(orders)
    .set({
      deliveryStatus,
      ...(deliveryStatus === "delivered" && {
        deliveryDate: deliveryDate ?? new Date(),
      }),
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id))
    .returning();
  return order;
}

export async function updateTrackingInfo(
  id: string,
  data: {
    shippingProvider?: string;
    trackingCode?: string;
    estimatedDeliveryDate?: Date;
  }
) {
  const [order] = await db
    .update(orders)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning();
  return order;
}
