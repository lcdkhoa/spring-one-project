import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guard";
import {
  getPromotionById,
  getPromotionByCode,
  updatePromotion,
  deletePromotion,
} from "@/app/api/promotions/services/promotions.service";

const UpdatePromotionSchema = z.object({
  code: z
    .string()
    .min(1)
    .max(50)
    .transform((v) => v.toUpperCase().trim())
    .optional(),
  discountType: z.enum(["percentage", "fixed"]).optional(),
  discountValue: z.number().positive().optional(),
  maxDiscount: z.number().positive().nullable().optional(),
  minOrderAmount: z.number().min(0).optional(),
  usageLimit: z.number().int().positive().nullable().optional(),
  // NULL = remove restriction; omit = keep existing
  startDate: z.string().datetime({ offset: true }).nullable().optional(),
  endDate: z.string().datetime({ offset: true }).nullable().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await params;

    const promotion = await getPromotionById(id);
    if (!promotion) {
      return NextResponse.json(
        { error: "Promotion not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: promotion });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("GET /api/admin/promotions/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const body = await request.json();

    const parsed = UpdatePromotionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const existing = await getPromotionById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Promotion not found" },
        { status: 404 }
      );
    }

    const data = parsed.data;

    if (data.code && data.code !== existing.code) {
      const conflict = await getPromotionByCode(data.code);
      if (conflict) {
        return NextResponse.json(
          { error: "Promotion code already exists" },
          { status: 409 }
        );
      }
    }

    // Resolve effective dates: undefined = keep existing, null = clear restriction
    const startDate =
      data.startDate === undefined
        ? existing.startDate
        : data.startDate
        ? new Date(data.startDate)
        : null;
    const endDate =
      data.endDate === undefined
        ? existing.endDate
        : data.endDate
        ? new Date(data.endDate)
        : null;

    if (startDate && endDate && endDate <= startDate) {
      return NextResponse.json(
        { error: "End date must be after start date" },
        { status: 400 }
      );
    }

    const discountType = data.discountType ?? existing.discountType;
    const discountValue = data.discountValue ?? Number(existing.discountValue);
    if (discountType === "percentage" && discountValue > 100) {
      return NextResponse.json(
        { error: "Percentage discount cannot exceed 100%" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (data.code !== undefined) updateData.code = data.code;
    if (data.discountType !== undefined) updateData.discountType = data.discountType;
    if (data.discountValue !== undefined) updateData.discountValue = String(data.discountValue);
    if (data.maxDiscount !== undefined)
      updateData.maxDiscount =
        data.maxDiscount != null ? String(data.maxDiscount) : null;
    if (data.minOrderAmount !== undefined)
      updateData.minOrderAmount = String(data.minOrderAmount);
    if (data.usageLimit !== undefined) updateData.usageLimit = data.usageLimit;
    // Always write resolved dates when the field was explicitly included in request
    if ("startDate" in data) updateData.startDate = startDate;
    if ("endDate" in data) updateData.endDate = endDate;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    const updated = await updatePromotion(id, updateData);
    return NextResponse.json({ data: updated });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("PATCH /api/admin/promotions/[id] error:", error);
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

    const existing = await getPromotionById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Promotion not found" },
        { status: 404 }
      );
    }

    if (existing.usages && existing.usages.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete a promotion that has already been used in orders" },
        { status: 409 }
      );
    }

    await deletePromotion(id);
    return NextResponse.json({ data: { deleted: true } });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("DELETE /api/admin/promotions/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
