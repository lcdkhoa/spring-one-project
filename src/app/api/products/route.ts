import { NextResponse } from "next/server";
import { z } from "zod";
import { getProducts, countProducts } from "./services/products.service";

const QuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  categoryId: z.string().uuid().optional(),
  search: z.string().max(200).optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = QuerySchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      categoryId: searchParams.get("categoryId") || undefined,
      search: searchParams.get("search") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters" },
        { status: 400 }
      );
    }

    const { page, limit, categoryId, search } = parsed.data;
    const offset = (page - 1) * limit;

    const [items, total] = await Promise.all([
      getProducts({ categoryId, search, limit, offset, activeOnly: true }),
      countProducts({ categoryId, search, activeOnly: true }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: items,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
