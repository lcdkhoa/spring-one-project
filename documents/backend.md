# Backend & Infrastructure Document

## Overview

Dự án SpringOne (SMLABVN) vận hành với **Next.js App Router** làm full-stack: Frontend render và **API Route Handlers** (`src/app/api/`) xử lý business logic. Database dùng **PostgreSQL** qua **Drizzle ORM** (connection string `DATABASE_URI`). Xác thực dùng **JWT** (cookie `token`) và **bcrypt** cho mật khẩu; không dùng Supabase Auth trong luồng hiện tại.

## Tech Stack

- **Database:** PostgreSQL (Drizzle ORM, driver `postgres`)
- **Authentication:** JWT (cookie `token`) + `jsonwebtoken` + `bcryptjs`; hỗ trợ đăng ký/đăng nhập qua API
- **Media Storage:** Cloudinary (upload ảnh sản phẩm, bài viết, mô tả markdown)
- **API:** Next.js Route Handlers dưới `src/app/api/`; client gọi qua `fetchApi` từ `src/lib/api.ts`
- **Hosting/Deployment:** Vercel

## Kiến trúc luồng dữ liệu

### 1. Data fetching (server-side)

- Trang cần SEO (trang chủ, danh sách sản phẩm, chi tiết sản phẩm): dùng **React Server Components**.
- Component async import `db` từ `@/db` (Drizzle) và gọi `db.query.*` hoặc `db.select().from(...)` trực tiếp.

### 2. Data mutation (API + client)

- Thay đổi dữ liệu (đăng ký, đăng nhập, giỏ hàng, đơn hàng, quản trị sản phẩm/đơn hàng/khuyến mãi/bài viết): client gọi **Route Handlers** qua `fetchApi(endpoint, { method, data })`.
- Route Handler đọc cookie `token`, dùng `verifyAuth()` hoặc `requireAdmin()` từ `src/lib/auth-guard.ts` để xác thực/phan quyền, sau đó thao tác DB qua Drizzle.

### 3. Authentication flow

- **Đăng ký:** `POST /api/users/register` → bcrypt hash password → insert `users` (Drizzle) → trả về thông tin user (không trả JWT trong tài liệu này; login mới cấp token).
- **Đăng nhập:** `POST /api/users/login` → kiểm tra password → tạo JWT (chứa `userId`, `username`, `roleId`, `roleCode`) → set cookie `token` (HttpOnly nếu API set cookie) và trả về user profile.
- **Xác thực request:** Middleware (trong `proxy.ts`) đọc cookie `token`, decode JWT (chỉ để lấy `roleCode`) để điều hướng. Bảo mật thật sự ở API: `verifyAuth(request)` / `requireAdmin(request)` verify chữ ký JWT và trả 401/403 nếu không hợp lệ.

### 4. Middleware (điều hướng & bảo vệ route)

- File: **`proxy.ts`** ở root (Next.js thường mong đợi `middleware.ts`; nếu cần thì đổi tên/export cho đúng).
- **next-intl:** Xử lý locale (prefix URL, default locale).
- **Bảo vệ route:**
  - **Customer-only** (`/cart`, `/checkout`, `/orders`): Chưa đăng nhập → redirect `/login`; đã đăng nhập admin → redirect `/`.
  - **Admin-only** (`/products/management`, `/orders/management`, `/promotions/management`): Chưa đăng nhập → redirect `/login`; đã đăng nhập nhưng không phải admin → redirect `/`.

## Media upload flow

1. Admin/Client chọn file (ảnh hoặc nội dung).
2. Client gửi request tới Route Handler (ví dụ `POST /api/admin/products/upload`, `upload-description`, `upload-content`; tương tự cho articles).
3. Server dùng Cloudinary (SDK hoặc API) upload, nhận `secure_url` hoặc public ID.
4. Server lưu URL/ID vào DB (bảng `products`, `product_descriptions`, `article_descriptions`, v.v. tùy nghiệp vụ).

## API endpoints (tham khảo)

- **Health:** `GET /api/health`
- **Auth:** `POST /api/users/register`, `POST /api/users/login`, `POST /api/users/logout`
- **User:** `GET/PATCH /api/users/profile`, change-password, upload-avatar
- **Địa chỉ:** `GET/POST /api/user-addresses`, `GET/PATCH/DELETE /api/user-addresses/[id]`
- **Sản phẩm:** `GET /api/products` (public), admin: `GET/POST /api/admin/products`, `GET/PATCH/DELETE /api/admin/products/[id]`, upload, upload-description; categories: `GET/POST /api/admin/categories`
- **Giỏ hàng:** `GET/POST /api/carts`, `PATCH/DELETE /api/carts/items/[id]`
- **Đơn hàng:** `GET/POST /api/orders`, `GET /api/orders/[id]`; admin: `GET /api/admin/orders`, `GET/PATCH /api/admin/orders/[id]`
- **Khuyến mãi:** `POST /api/promotions/validate`; admin: `GET/POST /api/admin/promotions`, `GET/PATCH/DELETE /api/admin/promotions/[id]`
- **Bài viết:** `GET /api/articles`, `GET /api/articles/[id]`; admin: CRUD + upload-image, upload-content
- **Thanh toán:** `GET /api/payment-methods`

Các route admin thường dùng `requireAdmin(request)` trước khi xử lý.
