import { NextResponse } from "next/server";
import { db } from "@/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET =
  process.env.JWT_SECRET || "default_super_secret_key_change_in_production";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { identifier, password } = body; // accept username or email

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Find user (by username or email)
    const user = await db.query.users.findFirst({
      where: (u, { or, eq }) =>
        or(eq(u.username, identifier), eq(u.email, identifier)),
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, username: user.username, roleId: user.roleId },
      JWT_SECRET,
      { expiresIn: "7d" } // 7 days expiration for standard session handling.
    );

    // Remove password before sending to client
    const { password: _, ...userWithoutPassword } = user;

    // Send JWT inside HttpOnly cookie for best security practices or alternatively as a response payload
    const response = NextResponse.json(
      { message: "Login successful", user: userWithoutPassword },
      { status: 200 }
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
      sameSite: "strict",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
