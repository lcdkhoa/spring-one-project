import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schemas";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { rateLimiter } from "@/lib/rate-limit";

const RegisterSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(50)
    .regex(/^[a-zA-Z0-9_]+$/, "Username must be alphanumeric"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  email: z.string().email("Invalid email address").max(255),
  firstName: z.string().max(100).optional().nullable(),
  lastName: z.string().max(100).optional().nullable(),
  phone: z.string().max(20).optional().nullable(),
  gender: z.string().max(10).optional().nullable(),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "unknown_ip";
  const isAllowed = rateLimiter.limit(`register_${ip}`, {
    limit: 5,
    windowMs: 60 * 1000,
  });

  if (!isAllowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { username, password, email, firstName, lastName, phone, gender } =
      parsed.data;

    const existingUser = await db.query.users.findFirst({
      where: (u, { or, eq }) =>
        or(eq(u.username, username), eq(u.email, email)),
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username or email already exists" },
        { status: 409 }
      );
    }

    const userRole = await db.query.roles.findFirst({
      where: (r, { eq }) => eq(r.code, "user"),
    });

    if (!userRole) {
      return NextResponse.json(
        { error: "Internal server error" },
        { status: 500 }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [newUser] = await db
      .insert(users)
      .values({
        username,
        email,
        password: hashedPassword,
        firstName: firstName || null,
        lastName: lastName || null,
        phone: phone || null,
        gender: gender || null,
        roleId: userRole.id,
      })
      .returning();

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...userWithoutPassword } = newUser;

    return NextResponse.json(
      { message: "User registered successfully", user: userWithoutPassword },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
