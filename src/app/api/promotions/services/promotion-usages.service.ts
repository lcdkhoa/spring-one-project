import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { promotionUsages, type NewPromotionUsage } from "@/db/db.schema";

export async function getUsagesByPromotion(promotionId: string) {
  return db.query.promotionUsages.findMany({
    where: eq(promotionUsages.promotionId, promotionId),
    with: { user: true, order: true },
  });
}

export async function getUsagesByUser(userId: string) {
  return db.query.promotionUsages.findMany({
    where: eq(promotionUsages.userId, userId),
    with: { promotion: true },
  });
}

export async function hasUserUsedPromotion(
  userId: string,
  promotionId: string
): Promise<boolean> {
  const usage = await db.query.promotionUsages.findFirst({
    where: and(
      eq(promotionUsages.userId, userId),
      eq(promotionUsages.promotionId, promotionId)
    ),
  });
  return Boolean(usage);
}

export async function createUsage(data: NewPromotionUsage) {
  const [usage] = await db.insert(promotionUsages).values(data).returning();
  return usage;
}
