import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getArticles, countArticles } from "./services/articles.service";

const QuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  search: z.string().max(200).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = QuerySchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      search: searchParams.get("search") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters" },
        { status: 400 }
      );
    }

    const { page, limit, search } = parsed.data;
    const offset = (page - 1) * limit;

    const [items, total] = await Promise.all([
      getArticles({ limit, offset, publishedOnly: true, search }),
      countArticles({ publishedOnly: true, search }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: items,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error("GET /api/articles error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
