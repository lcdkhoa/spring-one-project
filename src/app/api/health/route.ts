import { NextResponse } from "next/server";
import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Ping the Supabase database
    const start = Date.now();
    await db.execute(sql`SELECT 1 AS health_check`);
    const duration = Date.now() - start;

    return NextResponse.json(
      {
        status: "ok",
        message: "Successfully connected to the database",
        duration: `${duration}ms`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Database connection error:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Failed to connect to the database",
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
