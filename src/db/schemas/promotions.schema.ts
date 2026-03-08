import {
  boolean,
  integer,
  numeric,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const promotions = pgTable(
  "promotions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: varchar("code", { length: 50 }).notNull(),
    discountType: varchar("discount_type", { length: 20 }).notNull(),
    // 'percentage' | 'fixed'
    discountValue: numeric("discount_value", {
      precision: 12,
      scale: 2,
    }).notNull(),
    maxDiscount: numeric("max_discount", { precision: 12, scale: 2 }),
    minOrderAmount: numeric("min_order_amount", {
      precision: 12,
      scale: 2,
    }).default("0"),
    usageLimit: integer("usage_limit"), // NULL = unlimited
    usageCount: integer("usage_count").notNull().default(0),
    // NULL startDate = no "available from" restriction (active immediately)
    // NULL endDate   = no expiry (valid indefinitely)
    startDate: timestamp("start_date", { withTimezone: true }),
    endDate: timestamp("end_date", { withTimezone: true }),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("promotions_code_uniq").on(t.code)]
);

export type Promotion = typeof promotions.$inferSelect;
export type NewPromotion = typeof promotions.$inferInsert;
