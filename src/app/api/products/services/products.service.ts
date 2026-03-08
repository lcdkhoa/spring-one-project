import { and, eq, ilike, sql } from "drizzle-orm";
import { db } from "@/db";
import { products, inventoryLogs, type NewProduct } from "@/db/schemas";

export interface GetProductsOptions {
  categoryId?: string;
  activeOnly?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
  includeDescription?: boolean;
}

export async function getProducts(opts: GetProductsOptions = {}) {
  const {
    categoryId,
    activeOnly = true,
    search,
    limit = 20,
    offset = 0,
    includeDescription = false,
  } = opts;

  return db.query.products.findMany({
    where: (p, { and: _and, eq: _eq, ilike: _ilike }) => {
      const conditions = [];
      if (activeOnly) conditions.push(_eq(p.isActive, true));
      if (categoryId) conditions.push(_eq(p.categoryId, categoryId));
      if (search) conditions.push(_ilike(p.name, `%${search}%`));
      return conditions.length > 0 ? _and(...conditions) : undefined;
    },
    with: {
      category: true,
      ...(includeDescription ? { description: true } : {}),
    },
    limit,
    offset,
    orderBy: (p, { desc }) => [desc(p.createdAt)],
  });
}

export async function countProducts(
  opts: Omit<GetProductsOptions, "limit" | "offset"> = {}
) {
  const { categoryId, activeOnly = true, search } = opts;

  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(
      and(
        activeOnly ? eq(products.isActive, true) : undefined,
        categoryId ? eq(products.categoryId, categoryId) : undefined,
        search ? ilike(products.name, `%${search}%`) : undefined
      )
    );

  return Number(result[0]?.count || 0);
}

export async function getProductById(id: string) {
  return db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      category: true,
      description: true,
      reviews: { with: { user: true }, limit: 10 },
    },
  });
}

export async function getProductBySku(sku: string) {
  return db.query.products.findFirst({
    where: eq(products.sku, sku),
    with: { category: true },
  });
}

export async function getProductByCode(code: string) {
  return db.query.products.findFirst({
    where: eq(products.code, code),
  });
}

export async function createProduct(data: NewProduct) {
  const [product] = await db.insert(products).values(data).returning();
  return product;
}

export async function updateProduct(id: string, data: Partial<NewProduct>) {
  const [product] = await db
    .update(products)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(products.id, id))
    .returning();
  return product;
}

export async function deleteProduct(id: string) {
  const [product] = await db
    .delete(products)
    .where(eq(products.id, id))
    .returning();
  return product;
}

/**
 * Adjusts product stock and writes an inventory log entry atomically.
 */
export async function updateStock(
  productId: string,
  delta: number,
  changeType: "import" | "export" | "adjustment" | "return",
  opts: { referenceId?: string; note?: string; createdBy?: string } = {}
) {
  return db.transaction(async (tx) => {
    const [product] = await tx
      .select({ stock: products.stock })
      .from(products)
      .where(eq(products.id, productId))
      .for("update");

    if (!product) throw new Error(`Product ${productId} not found`);

    const stockBefore = product.stock;
    const stockAfter = stockBefore + delta;

    if (stockAfter < 0) {
      throw new Error(
        `Insufficient stock: current=${stockBefore}, requested delta=${delta}`
      );
    }

    const [updated] = await tx
      .update(products)
      .set({ stock: stockAfter, updatedAt: new Date() })
      .where(eq(products.id, productId))
      .returning();

    await tx.insert(inventoryLogs).values({
      productId,
      changeType,
      quantity: delta,
      stockBefore,
      stockAfter,
      referenceId: opts.referenceId,
      note: opts.note,
      createdBy: opts.createdBy,
    });

    return updated;
  });
}
