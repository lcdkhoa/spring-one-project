import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderStatusLogs, type NewOrderStatusLog } from "@/db/db.schema";

export async function getLogsByOrder(orderId: string) {
  return db.query.orderStatusLogs.findMany({
    where: eq(orderStatusLogs.orderId, orderId),
    with: { changedByUser: true },
    orderBy: (l, { desc }) => [desc(l.changedAt)],
  });
}

export async function createStatusLog(data: NewOrderStatusLog) {
  const [log] = await db.insert(orderStatusLogs).values(data).returning();
  return log;
}
