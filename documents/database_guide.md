# Tương tác với Database bằng Drizzle ORM và Supabase

Dự án này sử dụng mô hình kết hợp giữa **Drizzle ORM** (để query/mutate data thông qua PostgreSQL) và **Supabase Client** (để thực hiện các tác vụ Authentication, Storage, v.v.).

Tài liệu này sẽ hướng dẫn bạn cách sử dụng Database đúng chuẩn trong dự án theo cấu hình hiện tại.

## 1. Cấu trúc thư mục

```text
src/
├── db/
│   ├── index.ts        # Instance kết nối Drizzle ORM chính thức
│   ├── schema.ts       # Định nghĩa các bảng (tables), relations
│   └── migrations/     # Thư mục chứa file SQL để migrate (được sinh tự động)
├── lib/
│   └── supabase/       # Khởi tạo Supabase client dùng cho Auth/Storage (Client & Server)
└── app/
    └── api/            # API endpoints (như /api/health)
```

## 2. Làm việc với Schema (Drizzle)

Toàn bộ bảng và cấu trúc của cơ sở dữ liệu sẽ được quản lý bằng code TypeScript. Drizzle cho phép định nghĩa loại dữ liệu mạnh mẽ từ schema.

### Định nghĩa bảng mới

Mở file `src/db/schema.ts` và thêm định nghĩa:

```typescript
import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Thêm bảng sản phẩm ví dụ:
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: serial("price").notNull(),
  imageUrl: text("image_url"), // URL này sau có thể lưu từ Supabase Storage
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

### Tạo file Migration & Áp dụng thay đổi

Sau khi thay đổi/thêm bảng ở file `schema.ts`, bạn cần chạy 2 lệnh sau:

1. **Sinh file SQL Migration:**
   Lệnh này đọc schema và xuất ra file SQL trong folder `src/db/migrations`.

   ```bash
   npx drizzle-kit generate
   ```

2. **Áp dụng lên Database:**
   Lệnh này thực thi các lệnh migration lên database thật (Local/Remote) của bạn.
   ```bash
   npx drizzle-kit migrate
   ```

## 3. Query Database (Drizzle)

Việc query và nhận về type-safe raw data sẽ thực hiện bằng instance database (`db`) tại module `src/db`.

**Lên lấy Database Connection Instance:**

```typescript
import { db } from "@/db"; // import alias
import { users, products } from "@/db/schema";
```

### Các ví dụ thông dụng (CRUD)

**Lấy toàn bộ sản phẩm:**

```typescript
const allProducts = await db.select().from(products);
```

**Lấy dữ liệu có điều kiện (WHERE):**

```typescript
import { eq } from "drizzle-orm"; // Các toán tử: eq, gt, lt, and, or, like...

const getUser = await db
  .select()
  .from(users)
  .where(eq(users.email, "admin@example.com"));
```

**Thêm dữ liệu (INSERT):**

```typescript
const newUser = await db
  .insert(users)
  .values({
    name: "New User",
    email: "new_user@example.com",
  })
  .returning(); // .returning() để trả về dữ liệu vừa insert
```

**Cập nhật dữ liệu (UPDATE):**

```typescript
await db.update(users).set({ name: "Updated Name" }).where(eq(users.id, 1));
```

**Xoá dữ liệu (DELETE):**

```typescript
await db.delete(users).where(eq(users.id, 1));
```

## 4. Tương tác với Supabase Storage / Auth

Mặc dù thao tác database đã có Drizzle lo, nhưng nếu bạn cần gọi các dịch vụ khác của Supabase (ví dụ upload file), bạn sẽ cần sử dụng Client của Supabase mà bạn đã setup.

Đảm bảo bạn luôn kiểm tra ngữ cảnh là bạn đang ở Server (Route Handlers, Server Action, Server Component) hay là Browser/Client Component.

**Ví dụ, Upload ảnh ở Server (ví dụ Server Action):**

```typescript
import { createClient } from "@/lib/supabase/server";

export async function uploadProductImage(formData: FormData) {
  const file = formData.get("image") as File;

  // Tránh việc truyền tham số tĩnh ở bản mới, dùng hàm khởi tạo server-side
  const supabase = createClient();

  const { data, error } = await supabase.storage
    .from("product-images")
    .upload(`public/${file.name}`, file);

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
```

## 5. Tổng kết quy trình chuẩn

1. Nếu cần **sửa cấu trúc DB** -> Sửa `src/db/schema.ts` -> Chạy `generate` -> Chạy `migrate`.
2. Nếu bạn cần query thông thường (Select, Insert, Update) -> Dùng `db` từ `@/db` **(Drizzle)**
3. Nếu bạn cần sử dụng dịch vụ tệp (Image storage) hoăc Đăng Nhập/Đăng ký -> Dùng **Supabase Client SDK** (`lib/supabase/server` hoặc `lib/supabase/client`).
