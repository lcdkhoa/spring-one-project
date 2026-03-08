import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/lib/auth-guard";
import { createOrder, getOrdersByUser } from "./services/orders.service";
import { getCartByUser } from "@/app/api/carts/services/cart.service";
import { removeCartItem } from "@/app/api/carts/services/cart-items.service";
import { getPaymentMethodById } from "@/app/api/payments/services/payment-methods.service";
import {
  getValidPromotion,
  incrementUsage,
} from "@/app/api/promotions/services/promotions.service";
import {
  hasUserUsedPromotion,
  createUsage,
} from "@/app/api/promotions/services/promotion-usages.service";
import {
  getProductById,
  updateStock,
} from "@/app/api/products/services/products.service";
import type { NewOrderItem } from "@/db/schemas";

const PlaceOrderSchema = z.object({
  shippingName: z.string().min(1).max(100),
  phone: z.string().min(1).max(20),
  address: z.string().min(1),
  paymentMethodId: z.string().uuid(),
  promotionCode: z.string().optional().nullable(),
  note: z.string().max(1000).optional().nullable(),
  cartItemIds: z.array(z.string().uuid()).min(1, "At least one item required"),
});

export async function GET(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 20)
    );

    const orders = await getOrdersByUser(payload.userId, {
      limit,
      offset: (page - 1) * limit,
    });

    return NextResponse.json({ data: orders });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const body = await request.json();

    const parsed = PlaceOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const {
      shippingName,
      phone,
      address,
      paymentMethodId,
      promotionCode,
      note,
      cartItemIds,
    } = parsed.data;

    const paymentMethod = await getPaymentMethodById(paymentMethodId);
    if (!paymentMethod) {
      return NextResponse.json(
        { error: "Payment method not found" },
        { status: 400 }
      );
    }

    const cart = await getCartByUser(payload.userId);
    if (!cart || !cart.items || cart.items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const selectedItems = cart.items.filter((item) =>
      cartItemIds.includes(item.id)
    );
    if (selectedItems.length === 0) {
      return NextResponse.json(
        { error: "No valid cart items selected" },
        { status: 400 }
      );
    }

    // Validate stock and product availability
    for (const item of selectedItems) {
      const product = await getProductById(item.productId);
      if (!product || !product.isActive) {
        return NextResponse.json(
          {
            error: `Product "${item.product?.name || item.productId}" is no longer available`,
          },
          { status: 400 }
        );
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for "${product.name}". Available: ${product.stock}`,
          },
          { status: 400 }
        );
      }
    }

    let totalAmount = selectedItems.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0
    );
    let totalDiscount = 0;
    let promotionId: string | undefined;

    if (promotionCode) {
      const promo = await getValidPromotion(promotionCode, totalAmount);
      if (!promo) {
        return NextResponse.json(
          { error: "Invalid or expired promotion code" },
          { status: 400 }
        );
      }

      if (
        promo.minOrderAmount &&
        totalAmount < Number(promo.minOrderAmount)
      ) {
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

      if (promo.discountType === "percentage") {
        totalDiscount = totalAmount * (Number(promo.discountValue) / 100);
        if (promo.maxDiscount) {
          totalDiscount = Math.min(totalDiscount, Number(promo.maxDiscount));
        }
      } else {
        totalDiscount = Number(promo.discountValue);
      }

      promotionId = promo.id;
    }

    const totalPaid = Math.max(0, totalAmount - totalDiscount);

    const orderItems: NewOrderItem[] = selectedItems.map((item) => ({
      orderId: "",
      productId: item.productId,
      productName: item.product?.name || "Unknown",
      productCode: item.product?.id || "Unknown",
      quantity: item.quantity,
      price: item.price,
      discount: "0",
    }));

    const order = await createOrder(
      {
        userId: payload.userId,
        paymentMethodId,
        promotionId,
        shippingName,
        phone,
        address,
        totalAmount: String(totalAmount),
        totalDiscount: String(totalDiscount),
        totalPaid: String(totalPaid),
        note,
      },
      orderItems
    );

    // Deduct stock for each ordered product
    for (const item of selectedItems) {
      await updateStock(item.productId, -item.quantity, "export", {
        referenceId: order.id,
        note: `Order ${order.id}`,
        createdBy: payload.userId,
      });
    }

    // Remove only the ordered items from cart
    for (const item of selectedItems) {
      await removeCartItem(item.id);
    }

    // Track promotion usage and increment counter
    if (promotionId) {
      await Promise.all([
        incrementUsage(promotionId),
        createUsage({
          promotionId,
          userId: payload.userId,
          orderId: order.id,
        }),
      ]);
    }

    return NextResponse.json({ data: order }, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
