import { eq } from "drizzle-orm";
import { db } from "@/db";
import { roles, type NewRole } from "@/db/db.schema";

export async function getRoles() {
  return db.query.roles.findMany({ orderBy: (r, { asc }) => [asc(r.name)] });
}

export async function getRoleById(id: string) {
  return db.query.roles.findFirst({ where: eq(roles.id, id) });
}

export async function getRoleByCode(code: string) {
  return db.query.roles.findFirst({ where: eq(roles.code, code) });
}

export async function createRole(data: NewRole) {
  const [role] = await db.insert(roles).values(data).returning();
  return role;
}

export async function updateRole(id: string, data: Partial<NewRole>) {
  const [role] = await db
    .update(roles)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(roles.id, id))
    .returning();
  return role;
}

export async function deleteRole(id: string) {
  const [role] = await db.delete(roles).where(eq(roles.id, id)).returning();
  return role;
}
