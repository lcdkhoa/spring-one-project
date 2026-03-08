import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guard";
import { z } from "zod";
import {
  getArticleById,
  updateArticle,
  deleteArticle,
} from "@/app/api/articles/services/articles.service";
import {
  createArticleDescription,
  updateArticleDescription,
  deleteArticleDescription,
} from "@/app/api/articles/services/article-descriptions.service";

const UpdateArticleSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  excerpt: z.string().min(1).optional(),
  imageUrl: z.string().max(255).nullable().optional(),
  isPublished: z.boolean().optional(),
  contentId: z.string().uuid().nullable().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await params;

    const article = await getArticleById(id);
    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    return NextResponse.json({ data: article });
  } catch (error) {
    console.error("Admin GET /articles/[id] error:", error);
    if (error instanceof NextResponse) return error;
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await requireAdmin(request);
    const { id } = await params;
    const body = await request.json();

    const parsed = UpdateArticleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const existing = await getArticleById(id);
    if (!existing) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const data = parsed.data;

    // Handle description update
    if (data.contentId !== undefined) {
      if (data.contentId === null) {
        // Remove description
        if (existing.descriptionId) {
          await deleteArticleDescription(existing.descriptionId);
        }
        data.contentId = null;
      } else if (existing.descriptionId) {
        // Update existing description
        await updateArticleDescription(existing.descriptionId, {
          contentId: data.contentId,
        });
      } else {
        // Create new description
        const desc = await createArticleDescription({
          contentId: data.contentId,
        });
        (data as Record<string, unknown>).descriptionId = desc.id;
      }
    }

    const updatePayload: Record<string, unknown> = {
      updatedBy: payload.userId,
    };
    if (data.title !== undefined) updatePayload.title = data.title;
    if (data.excerpt !== undefined) updatePayload.excerpt = data.excerpt;
    if (data.imageUrl !== undefined) updatePayload.imageUrl = data.imageUrl;
    if (data.isPublished !== undefined)
      updatePayload.isPublished = data.isPublished;
    if ((data as Record<string, unknown>).descriptionId !== undefined)
      updatePayload.descriptionId = (data as Record<string, unknown>)
        .descriptionId;
    if (data.contentId === null && existing.descriptionId)
      updatePayload.descriptionId = null;

    const article = await updateArticle(id, updatePayload);

    return NextResponse.json({ data: article });
  } catch (error) {
    console.error("Admin PUT /articles/[id] error:", error);
    if (error instanceof NextResponse) return error;
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await params;

    const existing = await getArticleById(id);
    if (!existing) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const article = await deleteArticle(id);

    // Clean up orphaned description
    if (existing.descriptionId) {
      await deleteArticleDescription(existing.descriptionId).catch(() => null);
    }

    return NextResponse.json({ data: article });
  } catch (error) {
    console.error("Admin DELETE /articles/[id] error:", error);
    if (error instanceof NextResponse) return error;
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
