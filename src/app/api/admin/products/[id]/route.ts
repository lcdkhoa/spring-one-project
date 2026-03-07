import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guard";
import {
  getProductById,
  updateProduct,
  deleteProduct,
} from "@/app/api/products/services/products.service";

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

    const updated = await updateProduct(id, {
      ...data,
      price: data.price !== undefined ? data.price.toString() : undefined,
      weight:
        data.weight !== undefined
          ? data.weight !== null
            ? data.weight.toString()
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
