# Tương tác với Database: Drizzle ORM và PostgreSQL

Dự án dùng **Drizzle ORM** kết nối trực tiếp **PostgreSQL** (biến môi trường `DATABASE_URI`) cho mọi thao tác dữ liệu. Không dùng Supabase cho database; Auth là JWT (cookie) do API tự quản lý. Media (ảnh, file) upload lên **Cloudinary** qua các API route.

## 1. Cấu trúc thư mục

```text
src/
├── db/
│   ├── index.ts           # Export instance Drizzle (drizzle(client, { schema }))
│   ├── schemas/           # Định nghĩa bảng (từng file theo domain)
│   │   ├── index.ts       # Barrel export tất cả schema + relations
│   │   ├── relations.ts   # Quan hệ giữa các bảng (Drizzle relational query)
│   │   ├── roles.schema.ts
│   │   ├── users.schema.ts
│   │   ├── user-addresses.schema.ts
│   │   ├── categories.schema.ts
│   │   ├── product-descriptions.schema.ts
│   │   ├── products.schema.ts
│   │   ├── reviews.schema.ts
│   │   ├── inventory-logs.schema.ts
│   │   ├── payment-methods.schema.ts
│   │   ├── promotions.schema.ts
│   │   ├── promotion-usages.schema.ts
│   │   ├── orders.schema.ts
│   │   ├── order-status-logs.schema.ts
│   │   ├── order-items.schema.ts
│   │   ├── cart.schema.ts
│   │   ├── cart-items.schema.ts
│   │   ├── article-descriptions.schema.ts
│   │   └── articles.schema.ts
│   └── migrations/        # File SQL migration (drizzle-kit generate)
│       ├── meta/
│       └── *.sql
└── app/
    └── api/               # Route Handlers gọi db từ @/db
```

## 2. Làm việc với Schema (Drizzle)

Schema được định nghĩa bằng TypeScript trong `src/db/schemas/`. Mỗi file thường export: bảng (table) và type `*Select` / `*Insert` (infer từ Drizzle).

### Thêm / sửa bảng

- Thêm hoặc sửa file trong `src/db/schemas/*.schema.ts` (vd. `pgTable("table_name", { ... })`).
- Export bảng mới trong `src/db/schemas/index.ts` nếu cần.
- Định nghĩa relation trong `src/db/schemas/relations.ts` để dùng `db.query.*` với relations.

### Tạo và chạy migration

1. **Sinh file SQL:**
   ```bash
   npx drizzle-kit generate
   ```
   File SQL nằm trong `src/db/migrations/`.

2. **Áp dụng lên database:**
   ```bash
   npx drizzle-kit migrate
   ```

## 3. Query database (Drizzle)

Import instance và schema từ `@/db` (alias trỏ tới `src/db`):

```typescript
import { db } from "@/db";
import { users, products } from "@/db/schemas";
import { eq, and, like } from "drizzle-orm";
```

### Ví dụ CRUD

**Select:**
```typescript
const all = await db.select().from(products);

const one = await db
  .select()
  .from(users)
  .where(eq(users.email, "admin@example.com"));
```

**Relational query (sau khi đã khai báo relations):**
```typescript
const withCategory = await db.query.products.findMany({
  where: eq(products.isActive, true),
  with: { category: true },
});
```

**Insert:**
```typescript
const [inserted] = await db.insert(users).values({
  username: "newuser",
  password: hashedPassword,
  email: "user@example.com",
  roleId: roleId,
}).returning();
```

**Update:**
```typescript
await db.update(users).set({ firstName: "New" }).where(eq(users.id, userId));
```

**Delete:**
```typescript
await db.delete(users).where(eq(users.id, userId));
```

## 4. Upload media (Cloudinary)

Upload ảnh/file không qua Drizzle; thực hiện trong **Route Handlers** (vd. `src/app/api/admin/products/upload/route.ts`). Server nhận file, gọi Cloudinary API/SDK, lấy URL hoặc public ID rồi lưu vào cột tương ứng trong bảng (vd. `products.image_urls`, `product_descriptions.content_id` nếu dùng asset ID).

## 5. Tổng kết quy trình

1. **Sửa cấu trúc DB:** Sửa file trong `src/db/schemas/` → `npx drizzle-kit generate` → `npx drizzle-kit migrate`.
2. **Query/Insert/Update/Delete:** Dùng `db` từ `@/db` (Drizzle).
3. **Auth:** JWT trong cookie, verify trong API bằng `verifyAuth()` / `requireAdmin()` từ `@/lib/auth-guard`.
4. **Media:** Upload qua Cloudinary trong API route, lưu URL/ID vào DB bằng Drizzle.
