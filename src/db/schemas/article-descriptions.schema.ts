import { pgTable, timestamp, uuid } from "drizzle-orm/pg-core";

// Long-form markdown content is stored externally (Cloudinary/storage).
// This table simply tracks the content asset ID.
export const articleDescriptions = pgTable("article_descriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  contentId: uuid("content_id").notNull(), // Cloudinary / storage asset id
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type ArticleDescription = typeof articleDescriptions.$inferSelect;
export type NewArticleDescription = typeof articleDescriptions.$inferInsert;
