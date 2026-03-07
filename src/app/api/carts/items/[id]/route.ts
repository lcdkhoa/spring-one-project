import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAuth } from "@/lib/auth-guard";
import { getCartByUser } from "../../services/cart.service";
import {
  getCartItemById,
  updateCartItem,
  removeCartItem,
} from "../../services/cart-items.service";

const UpdateCartItemSchema = z.object({
  quantity: z.number().int().min(1, "Quantity must be at least 1").optional(),
  note: z.string().max(500).optional().nullable(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await verifyAuth(request);
    const { id } = await params;

    const body = await request.json();
    const parsed = UpdateCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const cartItem = await getCartItemById(id);
    if (!cartItem) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 }
      );
    }

    const userCart = await getCartByUser(payload.userId);
    if (!userCart || userCart.id !== cartItem.cartId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (parsed.data.quantity && cartItem.product) {
      if (parsed.data.quantity > cartItem.product.stock) {
        return NextResponse.json(
          { error: "Insufficient stock" },
          { status: 400 }
        );
      }
    }

    await updateCartItem(id, parsed.data);

    const updatedCart = await getCartByUser(payload.userId);
    return NextResponse.json({ data: updatedCart });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("PATCH /api/carts/items/[id] error:", error);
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
    const payload = await verifyAuth(request);
    const { id } = await params;

    const cartItem = await getCartItemById(id);
    if (!cartItem) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 }
      );
    }

    const userCart = await getCartByUser(payload.userId);
    if (!userCart || userCart.id !== cartItem.cartId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await removeCartItem(id);

    const updatedCart = await getCartByUser(payload.userId);
    return NextResponse.json({ data: updatedCart });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("DELETE /api/carts/items/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
