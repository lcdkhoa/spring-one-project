import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type NewUser } from "@/db/db.schema";

export async function getUsers() {
  return db.query.users.findMany({
    with: { role: true },
    orderBy: (u, { asc }) => [asc(u.username)],
  });
}

export async function getUserById(id: string) {
  return db.query.users.findFirst({
    where: eq(users.id, id),
    with: { role: true, addresses: true },
  });
}

export async function getUserByEmail(email: string) {
  return db.query.users.findFirst({
    where: eq(users.email, email),
    with: { role: true },
  });
}

export async function getUserByUsername(username: string) {
  return db.query.users.findFirst({
    where: eq(users.username, username),
    with: { role: true },
  });
}

export async function createUser(data: NewUser) {
  const [user] = await db.insert(users).values(data).returning();
  return user;
}

export async function updateUser(id: string, data: Partial<NewUser>) {
  const [user] = await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning();
  return user;
}

export async function deleteUser(id: string) {
  const [user] = await db.delete(users).where(eq(users.id, id)).returning();
  return user;
}

export async function setUserActive(id: string, isActive: boolean) {
  return updateUser(id, { isActive });
}
