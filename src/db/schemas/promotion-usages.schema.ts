import {
  index,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { promotions } from "./promotions.schema";
import { users } from "./users.schema";
import { orders } from "./orders.schema";

export const promotionUsages = pgTable(
  "promotion_usages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    promotionId: uuid("promotion_id")
      .notNull()
      .references(() => promotions.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    usedAt: timestamp("used_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("promotion_usages_uniq").on(t.promotionId, t.userId, t.orderId),
    index("promotion_usages_user_idx").on(t.userId),
  ]
);

export type PromotionUsage = typeof promotionUsages.$inferSelect;
export type NewPromotionUsage = typeof promotionUsages.$inferInsert;
