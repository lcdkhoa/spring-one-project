/**
 * Central relations file.
 *
 * All Drizzle `relations()` definitions live here to avoid circular imports
 * between individual schema files. Each schema file defines only the pgTable;
 * joins / eager-loading are configured here and re-exported through index.ts.
 */
import { relations } from "drizzle-orm";

import { roles } from "./roles.schema";
import { users } from "./users.schema";
import { userAddresses } from "./user-addresses.schema";
import { articleDescriptions } from "./article-descriptions.schema";
import { articles } from "./articles.schema";
import { categories } from "./categories.schema";
import { productDescriptions } from "./product-descriptions.schema";
import { products } from "./products.schema";
import { reviews } from "./reviews.schema";
import { promotions } from "./promotions.schema";
import { promotionUsages } from "./promotion-usages.schema";
import { paymentMethods } from "./payment-methods.schema";
import { orders } from "./orders.schema";
import { orderStatusLogs } from "./order-status-logs.schema";
import { orderItems } from "./order-items.schema";
import { cart } from "./cart.schema";
import { cartItems } from "./cart-items.schema";
import { inventoryLogs } from "./inventory-logs.schema";

// ── ROLES ─────────────────────────────────────────────────────────────────────
export const rolesRelations = relations(roles, ({ many }) => ({
  users: many(users),
}));

// ── USERS ─────────────────────────────────────────────────────────────────────
export const usersRelations = relations(users, ({ one, many }) => ({
  role: one(roles, { fields: [users.roleId], references: [roles.id] }),
  addresses: many(userAddresses),
  reviews: many(reviews),
  cart: many(cart),
  orders: many(orders),
}));

// ── USER ADDRESSES ─────────────────────────────────────────────────────────────
export const userAddressesRelations = relations(userAddresses, ({ one }) => ({
  user: one(users, { fields: [userAddresses.userId], references: [users.id] }),
}));

// ── CATEGORIES ─────────────────────────────────────────────────────────────────
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

// ── PRODUCT DESCRIPTIONS ───────────────────────────────────────────────────────
export const productDescriptionsRelations = relations(
  productDescriptions,
  ({ one }) => ({
    product: one(products, {
      fields: [productDescriptions.id],
      references: [products.descriptionId],
    }),
  })
);

// ── PRODUCTS ───────────────────────────────────────────────────────────────────
export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  description: one(productDescriptions, {
    fields: [products.descriptionId],
    references: [productDescriptions.id],
  }),
  reviews: many(reviews),
  cartItems: many(cartItems),
  orderItems: many(orderItems),
  inventoryLogs: many(inventoryLogs),
}));

// ── REVIEWS ────────────────────────────────────────────────────────────────────
export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
  order: one(orders, { fields: [reviews.orderId], references: [orders.id] }),
}));

// ── PROMOTIONS ─────────────────────────────────────────────────────────────────
export const promotionsRelations = relations(promotions, ({ many }) => ({
  usages: many(promotionUsages),
  orders: many(orders),
}));

// ── PROMOTION USAGES ───────────────────────────────────────────────────────────
export const promotionUsagesRelations = relations(
  promotionUsages,
  ({ one }) => ({
    promotion: one(promotions, {
      fields: [promotionUsages.promotionId],
      references: [promotions.id],
    }),
    user: one(users, {
      fields: [promotionUsages.userId],
      references: [users.id],
    }),
    order: one(orders, {
      fields: [promotionUsages.orderId],
      references: [orders.id],
    }),
  })
);

// ── PAYMENT METHODS ────────────────────────────────────────────────────────────
export const paymentMethodsRelations = relations(
  paymentMethods,
  ({ many }) => ({
    orders: many(orders),
  })
);

// ── ORDERS ─────────────────────────────────────────────────────────────────────
export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  paymentMethod: one(paymentMethods, {
    fields: [orders.paymentMethodId],
    references: [paymentMethods.id],
  }),
  promotion: one(promotions, {
    fields: [orders.promotionId],
    references: [promotions.id],
  }),
  items: many(orderItems),
  statusLogs: many(orderStatusLogs),
  reviews: many(reviews),
  promotionUsages: many(promotionUsages),
}));

// ── ORDER STATUS LOGS ──────────────────────────────────────────────────────────
export const orderStatusLogsRelations = relations(
  orderStatusLogs,
  ({ one }) => ({
    order: one(orders, {
      fields: [orderStatusLogs.orderId],
      references: [orders.id],
    }),
    changedByUser: one(users, {
      fields: [orderStatusLogs.changedBy],
      references: [users.id],
    }),
  })
);

// ── ORDER ITEMS ────────────────────────────────────────────────────────────────
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

// ── CART ───────────────────────────────────────────────────────────────────────
export const cartRelations = relations(cart, ({ one, many }) => ({
  user: one(users, { fields: [cart.userId], references: [users.id] }),
  items: many(cartItems),
}));

// ── CART ITEMS ─────────────────────────────────────────────────────────────────
export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(cart, { fields: [cartItems.cartId], references: [cart.id] }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id],
  }),
}));

// ── INVENTORY LOGS ─────────────────────────────────────────────────────────────
export const inventoryLogsRelations = relations(inventoryLogs, ({ one }) => ({
  product: one(products, {
    fields: [inventoryLogs.productId],
    references: [products.id],
  }),
  createdByUser: one(users, {
    fields: [inventoryLogs.createdBy],
    references: [users.id],
  }),
}));

// ── ARTICLE DESCRIPTIONS ───────────────────────────────────────────────────────
export const articleDescriptionsRelations = relations(
  articleDescriptions,
  ({ one }) => ({
    article: one(articles, {
      fields: [articleDescriptions.id],
      references: [articles.descriptionId],
    }),
  })
);

// ── ARTICLES ───────────────────────────────────────────────────────────────────
export const articlesRelations = relations(articles, ({ one }) => ({
  description: one(articleDescriptions, {
    fields: [articles.descriptionId],
    references: [articleDescriptions.id],
  }),
  author: one(users, {
    fields: [articles.authorId],
    references: [users.id],
  }),
  createdByUser: one(users, {
    fields: [articles.createdBy],
    references: [users.id],
    relationName: "articlesCreatedBy",
  }),
  updatedByUser: one(users, {
    fields: [articles.updatedBy],
    references: [users.id],
    relationName: "articlesUpdatedBy",
  }),
}));
