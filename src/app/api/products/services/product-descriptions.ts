import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  productDescriptions,
  type NewProductDescription,
} from "@/db/db.schema";

export async function getDescriptionById(id: string) {
  return db.query.productDescriptions.findFirst({
    where: eq(productDescriptions.id, id),
  });
}

export async function createDescription(data: NewProductDescription) {
  const [desc] = await db.insert(productDescriptions).values(data).returning();
  return desc;
}

export async function updateDescription(
  id: string,
  data: Partial<NewProductDescription>
) {
  const [desc] = await db
    .update(productDescriptions)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(productDescriptions.id, id))
    .returning();
  return desc;
}

export async function deleteDescription(id: string) {
  const [desc] = await db
    .delete(productDescriptions)
    .where(eq(productDescriptions.id, id))
    .returning();
  return desc;
}
