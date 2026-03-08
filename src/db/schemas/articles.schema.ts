import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { articleDescriptions } from "./article-descriptions.schema";
import { users } from "./users.schema";

export const articles = pgTable(
  "articles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 255 }).notNull(),
    excerpt: text("excerpt").notNull(),
    imageUrl: varchar("image_url", { length: 255 }), // Cloudinary public ID for thumbnail
    isPublished: boolean("is_published").notNull().default(true),
    descriptionId: uuid("description_id").references(
      () => articleDescriptions.id,
      { onDelete: "set null" }
    ),
    authorId: uuid("author_id").references(() => users.id, {
      onDelete: "set null",
    }),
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
    index("articles_is_published_idx").on(t.isPublished),
    index("articles_created_at_idx").on(t.createdAt),
  ]
);

export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
