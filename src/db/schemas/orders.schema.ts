import {
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./users.schema";
import { paymentMethods } from "./payment-methods.schema";
import { promotions } from "./promotions.schema";

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    paymentMethodId: uuid("payment_method_id")
      .notNull()
      .references(() => paymentMethods.id),
    promotionId: uuid("promotion_id").references(() => promotions.id, {
      onDelete: "set null",
    }),
    // Shipping snapshot
    shippingName: varchar("shipping_name", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    address: text("address").notNull(),
    // Delivery logistics
    shippingProvider: varchar("shipping_provider", { length: 50 }),
    trackingCode: varchar("tracking_code", { length: 100 }),
    estimatedDeliveryDate: timestamp("estimated_delivery_date", {
      withTimezone: true,
    }),
    deliveryDate: timestamp("delivery_date", { withTimezone: true }),
    // Financials
    shippingFee: numeric("shipping_fee", { precision: 12, scale: 2 }).default(
      "0"
    ),
    totalAmount: numeric("total_amount", {
      precision: 12,
      scale: 2,
    }).notNull(),
    totalDiscount: numeric("total_discount", {
      precision: 12,
      scale: 2,
    }).default("0"),
    totalPaid: numeric("total_paid", { precision: 12, scale: 2 }).default("0"),
    // Status
    status: text("status").notNull().default("created"),
    // 'created' | 'confirmed' | 'shipping' | 'cancelled' | 'completed'
    paymentStatus: text("payment_status").notNull().default("pending"),
    // 'pending' | 'paid' | 'refunded' | 'cancelled'
    paymentDate: timestamp("payment_date", { withTimezone: true }),
    deliveryStatus: text("delivery_status").notNull().default("pending"),
    // 'pending' | 'picked_up' | 'in_transit' | 'delivered' | 'returned'
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("orders_user_id_idx").on(t.userId),
    index("orders_status_idx").on(t.status),
    index("orders_created_at_idx").on(t.createdAt),
  ]
);

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
