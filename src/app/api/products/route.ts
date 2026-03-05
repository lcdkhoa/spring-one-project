import { NextResponse } from "next/server";
import { getProducts, countProducts } from "./services/products.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "12", 10);
    const categoryId = searchParams.get("categoryId") || undefined;
    const search = searchParams.get("search") || undefined;

    const offset = (page - 1) * limit;

    const [items, total] = await Promise.all([
      getProducts({ categoryId, search, limit, offset, activeOnly: true }),
      countProducts({ categoryId, search, activeOnly: true }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
