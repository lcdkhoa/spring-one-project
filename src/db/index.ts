import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/db/schemas";

const connectionString = process.env.DATABASE_URI;

if (!connectionString) {
  throw new Error("DATABASE_URI environment variable is not set");
}

/*
 * Use a singleton pattern to prevent Next.js HMR from creating
 * multiple connections during development
 */

const globalForDb = globalThis as unknown as {
  postgresClient: postgres.Sql | undefined;
};

// Disable prefetch as it is not supported for "Transaction" pool mode in Supabase
const client =
  globalForDb.postgresClient ?? postgres(connectionString, { prepare: false });

if (process.env.NODE_ENV !== "production") {
  globalForDb.postgresClient = client;
}

export const db = drizzle(client, { schema });
