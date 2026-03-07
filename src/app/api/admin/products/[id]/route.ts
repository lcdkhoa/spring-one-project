import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guard";
import {
  getProductById,
  updateProduct,
  deleteProduct,
} from "@/app/api/products/services/products.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const payload = await requireAdmin(request);
    const { id } = await context.params;
    const body = await request.json();

    const existing = await getProductById(id);
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Validate imageUrls max 5 if provided
    if (body.imageUrls) {
      const urls = (body.imageUrls as string).split(",").filter(Boolean);
      if (urls.length > 5) {
        return NextResponse.json(
          { error: "Maximum 5 images allowed per product" },
          { status: 400 }
        );
      }
    }

    const updated = await updateProduct(id, {
      ...body,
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
