import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export interface JwtPayload {
  userId: string;
  username: string;
  roleId: string;
  roleCode: string;
}

/**
 * Verifies the JWT token from the `token` HttpOnly cookie.
 * Returns the decoded payload or throws a NextResponse error.
 */
export async function verifyAuth(request: NextRequest): Promise<JwtPayload> {
  const token = request.cookies.get("token")?.value;

  if (!token) {
    throw NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!JWT_SECRET) {
    throw NextResponse.json(
      { error: "Invalid or expired token" },
      { status: 401 }
    );
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return payload;
  } catch {
    throw NextResponse.json(
      { error: "Invalid or expired token" },
      { status: 401 }
    );
  }
}

/**
 * Requires the request to be authenticated AND have the `admin` role.
 * Throws a NextResponse with 401 (no token) or 403 (insufficient role).
 */
export async function requireAdmin(request: NextRequest): Promise<JwtPayload> {
  const payload = await verifyAuth(request);

  if (payload.roleCode !== "admin") {
    throw NextResponse.json(
      { error: "Forbidden: admin access required" },
      { status: 403 }
    );
  }

  return payload;
}
