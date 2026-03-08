import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/db";
import { promotions } from "@/db/schemas";
import {
  createPromotion,
  getPromotionByCode,
} from "@/app/api/promotions/services/promotions.service";

const CreatePromotionSchema = z.object({
  code: z
    .string()
    .min(1, "Code is required")
    .max(50)
    .transform((v) => v.toUpperCase().trim()),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().positive("Discount value must be positive"),
  maxDiscount: z.number().positive().nullable().optional(),
  minOrderAmount: z.number().min(0).default(0),
  usageLimit: z.number().int().positive().nullable().optional(),
  // NULL startDate = no "available from" restriction
  // NULL endDate   = no expiry
  startDate: z.string().datetime({ offset: true }).nullable().optional(),
  endDate: z.string().datetime({ offset: true }).nullable().optional(),
  isActive: z.boolean().default(true),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 20));
    const activeOnly = searchParams.get("activeOnly") === "true";

    const where = activeOnly ? eq(promotions.isActive, true) : undefined;

    const [promoList, countResult] = await Promise.all([
      db.query.promotions.findMany({
        where,
        with: { usages: true },
        limit,
        offset: (page - 1) * limit,
        orderBy: (p, { desc }) => [desc(p.createdAt)],
      }),
      db.select({ count: sql<number>`count(*)` }).from(promotions).where(where),
    ]);

    const total = Number(countResult[0]?.count || 0);

    return NextResponse.json({
      data: promoList,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("GET /api/admin/promotions error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = await request.json();

    const parsed = CreatePromotionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const existing = await getPromotionByCode(data.code);
    if (existing) {
      return NextResponse.json(
        { error: "Promotion code already exists" },
        { status: 409 }
      );
    }

    const startDate = data.startDate ? new Date(data.startDate) : null;
    const endDate = data.endDate ? new Date(data.endDate) : null;

    if (startDate && endDate && endDate <= startDate) {
      return NextResponse.json(
        { error: "End date must be after start date" },
        { status: 400 }
      );
    }

    if (data.discountType === "percentage" && data.discountValue > 100) {
      return NextResponse.json(
        { error: "Percentage discount cannot exceed 100%" },
        { status: 400 }
      );
    }

    const promotion = await createPromotion({
      code: data.code,
      discountType: data.discountType,
      discountValue: String(data.discountValue),
      maxDiscount: data.maxDiscount != null ? String(data.maxDiscount) : null,
      minOrderAmount: String(data.minOrderAmount),
      usageLimit: data.usageLimit ?? null,
      startDate,
      endDate,
      isActive: data.isActive,
    });

    return NextResponse.json({ data: promotion }, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("POST /api/admin/promotions error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
