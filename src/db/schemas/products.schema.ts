import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { categories } from "./categories.schema";
import { productDescriptions } from "./product-descriptions.schema";
import { users } from "./users.schema";

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sku: varchar("sku", { length: 100 }).notNull(),
    code: varchar("code", { length: 50 }).notNull(),
    name: varchar("name", { length: 100 }).notNull(),
    brand: varchar("brand", { length: 100 }),
    price: numeric("price", { precision: 12, scale: 2 }).notNull(),
    imageUrls: text("image_urls"), // comma-separated Cloudinary public IDs (max 5)
    videoUrl: varchar("video_url", { length: 255 }), // Cloudinary public ID for product video
    stock: integer("stock").notNull().default(0),
    specs: jsonb("specs"),
    weight: numeric("weight", { precision: 8, scale: 3 }),
    isActive: boolean("is_active").notNull().default(true),
    rating: numeric("rating", { precision: 3, scale: 2 }),
    ratingCount: integer("rating_count").notNull().default(0),
    descriptionId: uuid("description_id").references(
      () => productDescriptions.id,
      { onDelete: "set null" }
    ),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    updatedBy: uuid("updated_by").references(() => users.id, {
      onDelete: "set null",
    }),
  },
  (t) => [
    uniqueIndex("products_sku_uniq").on(t.sku),
    uniqueIndex("products_code_uniq").on(t.code),
    index("products_category_idx").on(t.categoryId),
    index("products_is_active_idx").on(t.isActive),
  ]
);

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
