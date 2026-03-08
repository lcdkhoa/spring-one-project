import { and, asc, count, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { articles, type NewArticle } from "@/db/schemas";

interface GetArticlesOptions {
  limit?: number;
  offset?: number;
  publishedOnly?: boolean;
  search?: string;
  includeDescription?: boolean;
}

export async function getArticles(options: GetArticlesOptions = {}) {
  const {
    limit = 12,
    offset = 0,
    publishedOnly = true,
    search,
    includeDescription = false,
  } = options;

  const conditions = [];
  if (publishedOnly) {
    conditions.push(eq(articles.isPublished, true));
  }
  if (search) {
    conditions.push(
      or(
        ilike(articles.title, `%${search}%`),
        ilike(articles.excerpt, `%${search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  return db.query.articles.findMany({
    where,
    limit,
    offset,
    orderBy: [desc(articles.createdAt)],
    with: includeDescription ? { description: true } : undefined,
  });
}

export async function countArticles(
  options: Pick<GetArticlesOptions, "publishedOnly" | "search"> = {}
) {
  const { publishedOnly = true, search } = options;

  const conditions = [];
  if (publishedOnly) {
    conditions.push(eq(articles.isPublished, true));
  }
  if (search) {
    conditions.push(
      or(
        ilike(articles.title, `%${search}%`),
        ilike(articles.excerpt, `%${search}%`)
      )
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [result] = await db
    .select({ count: count() })
    .from(articles)
    .where(where);
  return result?.count ?? 0;
}

export async function getArticleById(id: string) {
  return db.query.articles.findFirst({
    where: eq(articles.id, id),
    with: { description: true, author: true },
  });
}

export async function createArticle(data: NewArticle) {
  const [article] = await db.insert(articles).values(data).returning();
  return article;
}

export async function updateArticle(id: string, data: Partial<NewArticle>) {
  const [article] = await db
    .update(articles)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(articles.id, id))
    .returning();
  return article;
}

export async function deleteArticle(id: string) {
  const [article] = await db
    .delete(articles)
    .where(eq(articles.id, id))
    .returning();
  return article;
}

export async function getRecentArticles(limit = 3) {
  return db.query.articles.findMany({
    where: eq(articles.isPublished, true),
    limit,
    orderBy: [desc(articles.createdAt)],
  });
}
