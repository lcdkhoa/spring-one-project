import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, type NewCategory } from "@/db/db.schema";

export async function getCategories(activeOnly = true) {
  return db.query.categories.findMany({
    where: activeOnly ? eq(categories.isActive, true) : undefined,
    orderBy: (c, { asc }) => [asc(c.name)],
  });
}

export async function getCategoryById(id: string) {
  return db.query.categories.findFirst({
    where: eq(categories.id, id),
    with: { products: true },
  });
}

export async function getCategoryByCode(code: string) {
  return db.query.categories.findFirst({
    where: eq(categories.code, code),
  });
}

export async function createCategory(data: NewCategory) {
  const [category] = await db.insert(categories).values(data).returning();
  return category;
}

export async function updateCategory(id: string, data: Partial<NewCategory>) {
  const [category] = await db
    .update(categories)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(categories.id, id))
    .returning();
  return category;
}

export async function deleteCategory(id: string) {
  const [category] = await db
    .delete(categories)
    .where(eq(categories.id, id))
    .returning();
  return category;
}
