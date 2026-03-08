import { and, eq, sql, or, isNull, lte, gte } from "drizzle-orm";
import { db } from "@/db";
import { promotions, type NewPromotion } from "@/db/schemas";

export async function getPromotions(activeOnly = false) {
  return db.query.promotions.findMany({
    where: activeOnly ? eq(promotions.isActive, true) : undefined,
    orderBy: (p, { desc }) => [desc(p.createdAt)],
  });
}

export async function getPromotionById(id: string) {
  return db.query.promotions.findFirst({
    where: eq(promotions.id, id),
    with: { usages: true },
  });
}

export async function getPromotionByCode(code: string) {
  return db.query.promotions.findFirst({
    where: eq(promotions.code, code),
  });
}

/**
 * Returns a promotion that is valid right now for a given order amount.
 *
 * Date logic:
 *  - NULL startDate → no "available from" restriction (active immediately)
 *  - NULL endDate   → no expiry (valid indefinitely)
 *  - Both NULL      → always valid (no time restriction)
 */
export async function getValidPromotion(code: string, orderAmount: number) {
  const now = new Date();
  return db.query.promotions.findFirst({
    where: and(
      eq(promotions.code, code),
      eq(promotions.isActive, true),
      // startDate check: NULL means no restriction, otherwise must be <= now
      or(isNull(promotions.startDate), lte(promotions.startDate, now)),
      // endDate check: NULL means no expiry, otherwise must be >= now
      or(isNull(promotions.endDate), gte(promotions.endDate, now))
    ),
  });
}

export async function createPromotion(data: NewPromotion) {
  const [promotion] = await db.insert(promotions).values(data).returning();
  return promotion;
}

export async function updatePromotion(id: string, data: Partial<NewPromotion>) {
  const [promotion] = await db
    .update(promotions)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(promotions.id, id))
    .returning();
  return promotion;
}

export async function deletePromotion(id: string) {
  const [promotion] = await db
    .delete(promotions)
    .where(eq(promotions.id, id))
    .returning();
  return promotion;
}

/** Atomically increments usage_count by 1. */
export async function incrementUsage(id: string) {
  const [promotion] = await db
    .update(promotions)
    .set({
      usageCount: sql`${promotions.usageCount} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(promotions.id, id))
    .returning();
  return promotion;
}
