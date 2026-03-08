// ─── Schema barrel export ──────────────────────────────────────────────────────
// Import from '@/db/schemas' to access all table definitions and inferred types.
// Relations are re-exported here so Drizzle's query builder picks them up when
// the schema object is spread into drizzle({ schema }).

export * from "./roles.schema";
export * from "./users.schema";
export * from "./article-descriptions.schema";
export * from "./articles.schema";
export * from "./user-addresses.schema";
export * from "./categories.schema";
export * from "./product-descriptions.schema";
export * from "./products.schema";
export * from "./reviews.schema";
export * from "./promotions.schema";
export * from "./promotion-usages.schema";
export * from "./payment-methods.schema";
export * from "./orders.schema";
export * from "./order-status-logs.schema";
export * from "./order-items.schema";
export * from "./cart.schema";
export * from "./cart-items.schema";
export * from "./inventory-logs.schema";

// Re-export all relations so Drizzle's relational query builder works
export * from "./relations";
