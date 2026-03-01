import { eq } from "drizzle-orm";
import { db } from "@/db";
import { paymentMethods, type NewPaymentMethod } from "@/db/db.schema";

export async function getPaymentMethods() {
  return db.query.paymentMethods.findMany({
    orderBy: (pm, { asc }) => [asc(pm.name)],
  });
}

export async function getPaymentMethodById(id: string) {
  return db.query.paymentMethods.findFirst({
    where: eq(paymentMethods.id, id),
  });
}

export async function getPaymentMethodByCode(code: string) {
  return db.query.paymentMethods.findFirst({
    where: eq(paymentMethods.code, code),
  });
}

export async function createPaymentMethod(data: NewPaymentMethod) {
  const [pm] = await db.insert(paymentMethods).values(data).returning();
  return pm;
}

export async function updatePaymentMethod(
  id: string,
  data: Partial<NewPaymentMethod>
) {
  const [pm] = await db
    .update(paymentMethods)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(paymentMethods.id, id))
    .returning();
  return pm;
}

export async function deletePaymentMethod(id: string) {
  const [pm] = await db
    .delete(paymentMethods)
    .where(eq(paymentMethods.id, id))
    .returning();
  return pm;
}
