import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews, products, type NewReview } from "@/db/db.schema";

export async function getReviewsByProduct(
  productId: string,
  opts: { limit?: number; offset?: number } = {}
) {
  return db.query.reviews.findMany({
    where: eq(reviews.productId, productId),
    with: { user: true },
    limit: opts.limit ?? 20,
    offset: opts.offset ?? 0,
    orderBy: (r, { desc }) => [desc(r.createdAt)],
  });
}

export async function getReviewById(id: string) {
  return db.query.reviews.findFirst({
    where: eq(reviews.id, id),
    with: { user: true, product: true },
  });
}

export async function getReviewByUserAndProduct(
  userId: string,
  productId: string,
  orderId: string
) {
  return db.query.reviews.findFirst({
    where: and(
      eq(reviews.userId, userId),
      eq(reviews.productId, productId),
      eq(reviews.orderId, orderId)
    ),
  });
}

/**
 * Creates a review and updates the product aggregate rating.
 */
export async function createReview(data: NewReview) {
  return db.transaction(async (tx) => {
    const [review] = await tx.insert(reviews).values(data).returning();

    // Recalculate aggregate rating on the product
    const productReviews = await tx
      .select({ rating: reviews.rating })
      .from(reviews)
      .where(eq(reviews.productId, data.productId));

    const count = productReviews.length;
    const avg =
      count > 0
        ? productReviews.reduce((sum, r) => sum + Number(r.rating), 0) / count
        : 0;

    await tx
      .update(products)
      .set({
        rating: avg.toFixed(2),
        ratingCount: count,
        updatedAt: new Date(),
      })
      .where(eq(products.id, data.productId));

    return review;
  });
}

export async function updateReview(id: string, data: Partial<NewReview>) {
  const [review] = await db
    .update(reviews)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(reviews.id, id))
    .returning();
  return review;
}

export async function deleteReview(id: string) {
  const [review] = await db
    .delete(reviews)
    .where(eq(reviews.id, id))
    .returning();
  return review;
}
