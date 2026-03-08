import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guard";
import {
  getProductById,
  updateProduct,
  deleteProduct,
} from "@/app/api/products/services/products.service";
import {
  createDescription,
  updateDescription,
  deleteDescription,
} from "@/app/api/products/services/product-descriptions";

const UpdateProductSchema = z.object({
  sku: z.string().min(1).optional(),
  code: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  brand: z.string().optional().nullable(),
  price: z.coerce.number().min(0).optional(),
  stock: z.coerce.number().min(0).optional(),
  categoryId: z.string().uuid().optional(),
  imageUrls: z.string().optional().nullable(),
  videoUrl: z.string().optional().nullable(),
  specs: z.record(z.string(), z.unknown()).optional().nullable(),
  weight: z.coerce.number().min(0).optional().nullable(),
  isActive: z.boolean().optional(),
  descriptionContentId: z.string().uuid().nullable().optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const payload = await requireAdmin(request);
    const { id } = await context.params;
    const body = await request.json();

    const parsed = UpdateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const existing = await getProductById(id);
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const data = parsed.data;

    if (data.imageUrls) {
      const urls = data.imageUrls.split(",").filter(Boolean);
      if (urls.length > 5) {
        return NextResponse.json(
          { error: "Maximum 5 images allowed per product" },
          { status: 400 }
        );
      }
    }

    // Handle description linking
    let descriptionId: string | null | undefined;
    if (data.descriptionContentId !== undefined) {
      if (data.descriptionContentId) {
        if (existing.descriptionId) {
          await updateDescription(existing.descriptionId, {
            contentId: data.descriptionContentId,
          });
        } else {
          const desc = await createDescription({
            contentId: data.descriptionContentId,
          });
          descriptionId = desc.id;
        }
      } else {
        // Remove description
        descriptionId = null;
        if (existing.descriptionId) {
          await deleteDescription(existing.descriptionId);
        }
      }
    }

    const { descriptionContentId: _, ...productFields } = data;

    const updated = await updateProduct(id, {
      ...productFields,
      ...(descriptionId !== undefined ? { descriptionId } : {}),
      price:
        productFields.price !== undefined
          ? productFields.price.toString()
          : undefined,
      weight:
        productFields.weight !== undefined
          ? productFields.weight !== null
            ? productFields.weight.toString()
            : null
          : undefined,
      updatedBy: payload.userId,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("Admin PATCH /products/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireAdmin(request);
    const { id } = await context.params;

    const existing = await getProductById(id);
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await deleteProduct(id);

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("Admin DELETE /products/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
