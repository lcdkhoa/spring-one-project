import { eq } from "drizzle-orm";
import { db } from "@/db";
import { inventoryLogs, type NewInventoryLog } from "@/db/db.schema";

export async function getLogsByProduct(
  productId: string,
  opts: { limit?: number; offset?: number } = {}
) {
  return db.query.inventoryLogs.findMany({
    where: eq(inventoryLogs.productId, productId),
    with: { createdByUser: true },
    limit: opts.limit ?? 50,
    offset: opts.offset ?? 0,
    orderBy: (l, { desc }) => [desc(l.createdAt)],
  });
}

export async function getInventoryLogById(id: string) {
  return db.query.inventoryLogs.findFirst({
    where: eq(inventoryLogs.id, id),
    with: { product: true, createdByUser: true },
  });
}

/** Append-only — inventory logs are never updated or deleted. */
export async function createInventoryLog(data: NewInventoryLog) {
  const [log] = await db.insert(inventoryLogs).values(data).returning();
  return log;
}
