import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guard";
import { getCategories } from "@/app/api/products/services/product-categories.service";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);

    const categories = await getCategories(false); // include inactive for admin

    return NextResponse.json({ data: categories });
  } catch (error) {
    if (error instanceof NextResponse) return error;
    console.error("Admin GET /categories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
