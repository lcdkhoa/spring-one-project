import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { orders } from "./orders.schema";
import { users } from "./users.schema";

export const orderStatusLogs = pgTable(
  "order_status_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    status: text("status").notNull(),
    // 'created' | 'confirmed' | 'shipping' | 'cancelled' | 'completed'
    note: text("note"),
    changedBy: uuid("changed_by").references(() => users.id, {
      onDelete: "set null",
    }),
    changedAt: timestamp("changed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("order_status_logs_order_id_idx").on(t.orderId)]
);

export type OrderStatusLog = typeof orderStatusLogs.$inferSelect;
export type NewOrderStatusLog = typeof orderStatusLogs.$inferInsert;
