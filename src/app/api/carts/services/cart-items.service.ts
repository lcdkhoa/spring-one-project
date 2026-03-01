import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, type NewCartItem } from "@/db/db.schema";

export async function getCartItems(cartId: string) {
  return db.query.cartItems.findMany({
    where: eq(cartItems.cartId, cartId),
    with: { product: true },
    orderBy: (i, { asc }) => [asc(i.createdAt)],
  });
}

export async function getCartItemById(id: string) {
  return db.query.cartItems.findFirst({
    where: eq(cartItems.id, id),
    with: { product: true },
  });
}

/** Adds a product to the cart. If it already exists, bumps the quantity. */
export async function addCartItem(data: NewCartItem) {
  const existing = await db.query.cartItems.findFirst({
    where: and(
      eq(cartItems.cartId, data.cartId),
      eq(cartItems.productId, data.productId)
    ),
  });

  if (existing) {
    return updateCartItemQty(
      existing.id,
      existing.quantity + (data.quantity ?? 1)
    );
  }

  const [item] = await db.insert(cartItems).values(data).returning();
  return item;
}

export async function updateCartItemQty(id: string, quantity: number) {
  const [item] = await db
    .update(cartItems)
    .set({ quantity, updatedAt: new Date() })
    .where(eq(cartItems.id, id))
    .returning();
  return item;
}

export async function updateCartItem(id: string, data: Partial<NewCartItem>) {
  const [item] = await db
    .update(cartItems)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(cartItems.id, id))
    .returning();
  return item;
}

export async function removeCartItem(id: string) {
  const [item] = await db
    .delete(cartItems)
    .where(eq(cartItems.id, id))
    .returning();
  return item;
}

export async function clearCartItems(cartId: string) {
  return db.delete(cartItems).where(eq(cartItems.cartId, cartId));
}
