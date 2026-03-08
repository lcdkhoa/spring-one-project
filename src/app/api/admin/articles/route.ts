import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guard";
import { z } from "zod";
import {
  getArticles,
  countArticles,
  createArticle,
} from "@/app/api/articles/services/articles.service";
import { createArticleDescription } from "@/app/api/articles/services/article-descriptions.service";

const QuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().max(200).optional(),
});

const ArticleSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  excerpt: z.string().min(1, "Excerpt is required"),
  imageUrl: z.string().max(255).nullable().optional(),
  isPublished: z.boolean().default(true),
  contentId: z.string().uuid("Invalid content ID").nullable().optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);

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
      getArticles({
        limit,
        offset,
        publishedOnly: false,
        search,
        includeDescription: true,
      }),
      countArticles({ publishedOnly: false, search }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: items,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error("Admin GET /articles error:", error);
    if (error instanceof NextResponse) return error;
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await requireAdmin(request);
    const body = await request.json();

    const parsed = ArticleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    let descriptionId: string | undefined;
    if (data.contentId) {
      const desc = await createArticleDescription({
        contentId: data.contentId,
      });
      descriptionId = desc.id;
    }

    const article = await createArticle({
      title: data.title,
      excerpt: data.excerpt,
      imageUrl: data.imageUrl || null,
      isPublished: data.isPublished,
      descriptionId: descriptionId ?? null,
      authorId: payload.userId,
      createdBy: payload.userId,
      updatedBy: payload.userId,
    });

    return NextResponse.json({ data: article }, { status: 201 });
  } catch (error) {
    console.error("Admin POST /articles error:", error);
    if (error instanceof NextResponse) return error;
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
