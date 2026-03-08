import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/lib/auth-guard";
import { getValidPromotion } from "@/app/api/promotions/services/promotions.service";
import { hasUserUsedPromotion } from "@/app/api/promotions/services/promotion-usages.service";

const ValidateSchema = z.object({
  code: z.string().min(1).max(50),
  orderAmount: z.number().positive(),
});

export async function POST(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const body = await request.json();

    const parsed = ValidateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { code, orderAmount } = parsed.data;

    const promo = await getValidPromotion(code.toUpperCase().trim(), orderAmount);
    if (!promo) {
      return NextResponse.json(
        { error: "Invalid or expired promotion code" },
        { status: 400 }
      );
    }

    if (promo.minOrderAmount && orderAmount < Number(promo.minOrderAmount)) {
      return NextResponse.json(
        {
          error: `Minimum order amount for this promotion is ${promo.minOrderAmount}`,
        },
        { status: 400 }
      );
    }

    if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
      return NextResponse.json(
        { error: "Promotion usage limit reached" },
        { status: 400 }
      );
    }

    const alreadyUsed = await hasUserUsedPromotion(payload.userId, promo.id);
    if (alreadyUsed) {
      return NextResponse.json(
        { error: "You have already used this promotion code" },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (promo.discountType === "percentage") {
      discountAmount = orderAmount * (Number(promo.discountValue) / 100);
      if (promo.maxDiscount) {
        discountAmount = Math.min(discountAmount, Number(promo.maxDiscount));
      }
    } else {
      discountAmount = Math.min(Number(promo.discountValue), orderAmount);
    }

    return NextResponse.json({
      data: {
        id: promo.id,
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        maxDiscount: promo.maxDiscount,
        discountAmount,
      },
    });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("POST /api/promotions/validate error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
