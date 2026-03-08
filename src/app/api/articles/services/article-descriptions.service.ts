import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  articleDescriptions,
  type NewArticleDescription,
} from "@/db/schemas";

export async function getArticleDescriptionById(id: string) {
  return db.query.articleDescriptions.findFirst({
    where: eq(articleDescriptions.id, id),
  });
}

export async function createArticleDescription(
  data: NewArticleDescription
) {
  const [desc] = await db
    .insert(articleDescriptions)
    .values(data)
    .returning();
  return desc;
}

export async function updateArticleDescription(
  id: string,
  data: Partial<NewArticleDescription>
) {
  const [desc] = await db
    .update(articleDescriptions)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(articleDescriptions.id, id))
    .returning();
  return desc;
}

export async function deleteArticleDescription(id: string) {
  const [desc] = await db
    .delete(articleDescriptions)
    .where(eq(articleDescriptions.id, id))
    .returning();
  return desc;
}
