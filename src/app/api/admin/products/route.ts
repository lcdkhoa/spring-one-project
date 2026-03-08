import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guard";
import { z } from "zod";
import {
  getProducts,
  countProducts,
  createProduct,
} from "@/app/api/products/services/products.service";
import { createDescription } from "@/app/api/products/services/product-descriptions";

const QuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(20),
  categoryId: z.string().uuid().optional(),
  search: z.string().max(200).optional(),
});

const ProductSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  code: z.string().min(1, "Code is required"),
  name: z.string().min(1, "Name is required"),
  brand: z.string().optional().nullable(),
  price: z.coerce.number().min(0, "Price must be a positive number"),
  stock: z.coerce.number().min(0, "Stock cannot be negative").default(0),
  categoryId: z.string().uuid("Invalid category ID"),
  imageUrls: z.string().optional().nullable(),
  videoUrl: z.string().optional().nullable(),
  specs: z.record(z.string(), z.unknown()).optional().nullable(),
  weight: z.coerce.number().min(0).optional().nullable(),
  isActive: z.boolean().default(true),
  descriptionContentId: z.string().uuid().nullable().optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);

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
      getProducts({
        categoryId,
        search,
        limit,
        offset,
        activeOnly: false,
        includeDescription: true,
      }),
      countProducts({ categoryId, search, activeOnly: false }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      data: items,
      pagination: { page, limit, total, totalPages },
    });
  } catch (error) {
    console.error("Admin GET /products error:", error);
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

    const parsed = ProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Validate imageUrls max 5 images
    if (data.imageUrls) {
      const urls = data.imageUrls.split(",").filter(Boolean);
      if (urls.length > 5) {
        return NextResponse.json(
          { error: "Maximum 5 images allowed per product" },
          { status: 400 }
        );
      }
    }

    // Create product_description record if MD content was uploaded
    let descriptionId: string | undefined;
    if (data.descriptionContentId) {
      const desc = await createDescription({
        contentId: data.descriptionContentId,
      });
      descriptionId = desc.id;
    }

    const product = await createProduct({
      sku: data.sku,
      code: data.code,
      name: data.name,
      brand: data.brand || null,
      price: data.price.toString(),
      stock: data.stock,
      categoryId: data.categoryId,
      imageUrls: data.imageUrls || null,
      videoUrl: data.videoUrl || null,
      specs: data.specs || null,
      weight: data.weight ? data.weight.toString() : null,
      isActive: data.isActive,
      descriptionId,
      createdBy: payload.userId,
      updatedBy: payload.userId,
    });

    return NextResponse.json({ data: product }, { status: 201 });
  } catch (error) {
    console.error("Admin POST /products error:", error);
    if (error instanceof NextResponse) return error;
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
