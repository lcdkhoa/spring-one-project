import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { userAddresses, type NewUserAddress } from "@/db/db.schema";

export async function getAddressesByUser(userId: string) {
  return db.query.userAddresses.findMany({
    where: eq(userAddresses.userId, userId),
    orderBy: (a, { desc }) => [desc(a.isDefault), desc(a.createdAt)],
  });
}

export async function getAddressById(id: string) {
  return db.query.userAddresses.findFirst({
    where: eq(userAddresses.id, id),
  });
}

export async function createAddress(data: NewUserAddress) {
  const [address] = await db.insert(userAddresses).values(data).returning();
  return address;
}

export async function updateAddress(id: string, data: Partial<NewUserAddress>) {
  const [address] = await db
    .update(userAddresses)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(userAddresses.id, id))
    .returning();
  return address;
}

export async function deleteAddress(id: string) {
  const [address] = await db
    .delete(userAddresses)
    .where(eq(userAddresses.id, id))
    .returning();
  return address;
}

/**
 * Sets a given address as the default for the user,
 * clearing isDefault from all other addresses first.
 */
export async function setDefaultAddress(id: string, userId: string) {
  await db
    .update(userAddresses)
    .set({ isDefault: false, updatedAt: new Date() })
    .where(
      and(eq(userAddresses.userId, userId), eq(userAddresses.isDefault, true))
    );
  return updateAddress(id, { isDefault: true });
}
