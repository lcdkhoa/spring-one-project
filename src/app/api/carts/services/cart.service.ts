import { eq } from "drizzle-orm";
import { db } from "@/db";
import { cart, type NewCart } from "@/db/db.schema";

export async function getCartByUser(userId: string) {
  return db.query.cart.findFirst({
    where: eq(cart.userId, userId),
    with: {
      items: {
        with: { product: true },
        orderBy: (i, { asc }) => [asc(i.createdAt)],
      },
    },
  });
}

export async function getCartById(id: string) {
  return db.query.cart.findFirst({
    where: eq(cart.id, id),
    with: { items: { with: { product: true } } },
  });
}

/** Gets or creates a cart for the given user. */
export async function getOrCreateCart(userId: string) {
  const existing = await getCartByUser(userId);
  if (existing) return existing;

  const [newCart] = await db.insert(cart).values({ userId }).returning();
  return newCart;
}

export async function clearCart(userId: string) {
  const [updated] = await db
    .update(cart)
    .set({ updatedAt: new Date() })
    .where(eq(cart.userId, userId))
    .returning();
  return updated;
}
