import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, type NewOrderItem } from "@/db/db.schema";

export async function getItemsByOrder(orderId: string) {
  return db.query.orderItems.findMany({
    where: eq(orderItems.orderId, orderId),
    with: { product: true },
  });
}

export async function getOrderItemById(id: string) {
  return db.query.orderItems.findFirst({
    where: eq(orderItems.id, id),
    with: { product: true },
  });
}

/** Bulk-insert order items (use inside a transaction when creating an order). */
export async function createOrderItems(items: NewOrderItem[]) {
  if (items.length === 0) return [];
  return db.insert(orderItems).values(items).returning();
}
