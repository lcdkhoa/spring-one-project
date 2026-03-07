import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/lib/auth-guard";
import { getOrCreateCart, getCartByUser } from "./services/cart.service";
import { addCartItem } from "./services/cart-items.service";
import { getProductById } from "@/app/api/products/services/products.service";

const AddToCartSchema = z.object({
  productId: z.string().uuid("Invalid product ID"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").default(1),
  note: z.string().max(500).optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const payload = await verifyAuth(request);
    const cart = await getCartByUser(payload.userId);

    return NextResponse.json({ data: cart || { items: [] } });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("GET /api/carts error:", error);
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

    const parsed = AddToCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { productId, quantity, note } = parsed.data;

    const product = await getProductById(productId);
    if (!product || !product.isActive) {
      return NextResponse.json(
        { error: "Product not found or inactive" },
        { status: 404 }
      );
    }

    if (product.stock < quantity) {
      return NextResponse.json(
        { error: "Insufficient stock" },
        { status: 400 }
      );
    }

    const cart = await getOrCreateCart(payload.userId);

    await addCartItem({
      cartId: cart.id,
      productId,
      quantity,
      price: product.price,
      note: note || null,
    });

    const updatedCart = await getCartByUser(payload.userId);

    return NextResponse.json({ data: updatedCart }, { status: 201 });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("POST /api/carts error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
