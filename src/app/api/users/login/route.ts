import { NextResponse } from "next/server";
import { db } from "@/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimiter } from "@/lib/rate-limit";

const JWT_SECRET = process.env.JWT_SECRET;

export async function POST(req: Request) {
  // Rate limit: Max 5 login attempts per minute per IP
  const ip = req.headers.get("x-forwarded-for") || "unknown_ip";
  const isAllowed = rateLimiter.limit(`login_${ip}`, {
    limit: 5,
    windowMs: 60 * 1000,
  });

  if (!isAllowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const { identifier, password } = body; // accept username or email

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Find user (by username or email) with role
    const user = await db.query.users.findFirst({
      where: (u, { or, eq }) =>
        or(eq(u.username, identifier), eq(u.email, identifier)),
      with: { role: true },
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
    const roleCode = user.role?.code ?? "user";
    if (!JWT_SECRET) {
      throw new Error("Invalid credentials");
    }
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        roleId: user.roleId,
        roleCode,
      },
      JWT_SECRET,
      { expiresIn: "7d" } // 7 days expiration for standard session handling.
    );

    // Remove password and role object before sending to client
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _pw, role: _rl, ...userWithoutPassword } = user;

    // Send JWT inside HttpOnly cookie for best security practices or alternatively as a response payload
    const response = NextResponse.json(
      {
        message: "Login successful",
        user: { ...userWithoutPassword, roleCode },
      },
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
