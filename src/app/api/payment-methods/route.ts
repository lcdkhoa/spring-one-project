import { NextResponse } from "next/server";
import { getPaymentMethods } from "@/app/api/payments/services/payment-methods.service";

export async function GET() {
  try {
    const methods = await getPaymentMethods();
    return NextResponse.json({ data: methods });
  } catch (error) {
    console.error("GET /api/payment-methods error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
