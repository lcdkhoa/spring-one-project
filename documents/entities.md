# Database Entities Documentation

## Overview

Tài liệu mô tả cấu trúc dữ liệu của dự án SpringOne, định nghĩa bằng **Drizzle ORM** trong `src/db/schemas/`. Database là PostgreSQL (kết nối qua `DATABASE_URI`). Các bảng được export từ `src/db/schemas/index.ts` và quan hệ từ `relations.ts`.

## 1. Phân quyền & người dùng

### Bảng `roles`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK, default random | Mã vai trò |
| `code` | text | not null, unique | `user` \| `supervisor` \| `admin` |
| `name` | varchar(50) | not null | Tên hiển thị |
| `created_at`, `updated_at` | timestamptz | not null, default now | |

### Bảng `users`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK, default random | Mã user |
| `username` | varchar(255) | not null, unique | Tên đăng nhập |
| `password` | varchar(255) | not null | Băm bcrypt |
| `first_name`, `last_name` | varchar(50) | nullable | |
| `gender` | text | nullable | M \| F \| O |
| `phone` | varchar(20) | nullable | |
| `avatar_url` | varchar(255) | nullable | |
| `email` | varchar(255) | not null, unique | |
| `is_active` | boolean | not null, default true | |
| `role_id` | uuid | not null, FK -> roles.id | |
| `created_at`, `updated_at` | timestamptz | not null, default now | |

### Bảng `user_addresses`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `user_id` | uuid | not null, FK -> users.id, onDelete cascade | |
| `recipient_name` | varchar(100) | not null | |
| `phone` | varchar(20) | not null | |
| `address_line` | text | not null | |
| `district`, `province` | varchar(100) | nullable | |
| `is_default` | boolean | not null, default false | |
| `created_at`, `updated_at` | timestamptz | not null, default now | |

## 2. Danh mục & sản phẩm

### Bảng `categories`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `code` | varchar(50) | not null, unique | |
| `name` | varchar(50) | not null | |
| `is_active` | boolean | not null, default true | |
| `created_at`, `updated_at` | timestamptz | not null | |
| `created_by`, `updated_by` | uuid | FK -> users.id, set null | |

### Bảng `product_descriptions`

Lưu tham chiếu nội dung mô tả (markdown) lưu trên Cloudinary/storage.

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `content_id` | uuid | not null | Asset ID Cloudinary/storage |
| `created_at`, `updated_at` | timestamptz | not null | |

### Bảng `products`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `sku` | varchar(100) | not null, unique | |
| `code` | varchar(50) | not null, unique | |
| `name` | varchar(100) | not null | |
| `brand` | varchar(100) | nullable | |
| `price` | numeric(12,2) | not null | |
| `image_urls` | text | nullable | Nhiều URL (vd. comma-separated), tối đa 5 ảnh |
| `video_url` | varchar(255) | nullable | Public ID video Cloudinary |
| `stock` | integer | not null, default 0 | |
| `specs` | jsonb | nullable | Thông số kỹ thuật |
| `weight` | numeric(8,3) | nullable | |
| `is_active` | boolean | not null, default true | |
| `rating` | numeric(3,2) | nullable | |
| `rating_count` | integer | not null, default 0 | |
| `description_id` | uuid | FK -> product_descriptions.id, set null | |
| `category_id` | uuid | not null, FK -> categories.id | |
| `created_at`, `updated_at` | timestamptz | not null | |
| `created_by`, `updated_by` | uuid | FK -> users.id, set null | |

### Bảng `reviews`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `product_id` | uuid | not null, FK -> products.id, cascade | |
| `user_id` | uuid | not null, FK -> users.id, cascade | |
| `order_id` | uuid | not null, FK -> orders.id, cascade | |
| `rating` | numeric(3,2) | not null | |
| `comment` | text | nullable | |
| `created_at`, `updated_at` | timestamptz | not null | |
| Unique: (user_id, product_id, order_id) | | | |

### Bảng `inventory_logs`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `product_id` | uuid | not null, FK -> products.id | |
| `change_type` | text | not null | import \| export \| adjustment \| return |
| `quantity` | integer | not null | |
| `stock_before`, `stock_after` | integer | not null | |
| `reference_id` | uuid | nullable | orderId hoặc phiếu nhập |
| `note` | text | nullable | |
| `created_by` | uuid | FK -> users.id, set null | |
| `created_at` | timestamptz | not null | |

## 3. Khuyến mãi & thanh toán

### Bảng `payment_methods`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `code` | text | not null, unique | cash \| credit_card \| debit_card \| online_payment |
| `name` | varchar(50) | not null | |
| `created_at`, `updated_at` | timestamptz | not null | |

### Bảng `promotions`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `code` | varchar(50) | not null, unique | Mã khuyến mãi |
| `discount_type` | varchar(20) | not null | percentage \| fixed |
| `discount_value` | numeric(12,2) | not null | |
| `max_discount` | numeric(12,2) | nullable | |
| `min_order_amount` | numeric(12,2) | default 0 | |
| `usage_limit` | integer | nullable | null = không giới hạn |
| `usage_count` | integer | not null, default 0 | |
| `start_date`, `end_date` | timestamptz | nullable | null = không giới hạn thời gian |
| `is_active` | boolean | not null, default true | |
| `created_at`, `updated_at` | timestamptz | not null | |

### Bảng `promotion_usages`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `promotion_id` | uuid | not null, FK -> promotions.id, cascade | |
| `user_id` | uuid | not null, FK -> users.id, cascade | |
| `order_id` | uuid | not null, FK -> orders.id, cascade | |
| `used_at` | timestamptz | not null | |
| Unique: (promotion_id, user_id, order_id) | | | |

## 4. Đơn hàng

### Bảng `orders`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `user_id` | uuid | not null, FK -> users.id | |
| `payment_method_id` | uuid | not null, FK -> payment_methods.id | |
| `promotion_id` | uuid | FK -> promotions.id, set null | |
| `shipping_name` | varchar(100) | not null | |
| `phone` | varchar(20) | not null | |
| `address` | text | not null | Địa chỉ giao hàng (snapshot) |
| `shipping_provider` | varchar(50) | nullable | |
| `tracking_code` | varchar(100) | nullable | |
| `estimated_delivery_date`, `delivery_date` | timestamptz | nullable | |
| `shipping_fee` | numeric(12,2) | default 0 | |
| `total_amount` | numeric(12,2) | not null | |
| `total_discount` | numeric(12,2) | default 0 | |
| `total_paid` | numeric(12,2) | default 0 | |
| `status` | text | not null, default 'created' | created \| confirmed \| shipping \| cancelled \| completed |
| `payment_status` | text | not null, default 'pending' | pending \| paid \| refunded \| cancelled |
| `payment_date` | timestamptz | nullable | |
| `delivery_status` | text | not null, default 'pending' | pending \| picked_up \| in_transit \| delivered \| returned |
| `note` | text | nullable | |
| `created_at`, `updated_at` | timestamptz | not null | |

### Bảng `order_items`

Snapshot từng dòng sản phẩm trong đơn (giá tại thời điểm đặt).

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `order_id` | uuid | not null, FK -> orders.id, cascade | |
| `product_id` | uuid | not null, FK -> products.id | |
| `product_name` | varchar(100) | not null | |
| `product_code` | varchar(50) | not null | |
| `quantity` | integer | not null | |
| `price` | numeric(12,2) | not null | Giá tại thời điểm đặt |
| `discount` | numeric(12,2) | default 0 | |
| `created_at`, `updated_at` | timestamptz | not null | |

### Bảng `order_status_logs`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `order_id` | uuid | not null, FK -> orders.id, cascade | |
| `status` | text | not null | created \| confirmed \| shipping \| cancelled \| completed |
| `note` | text | nullable | |
| `changed_by` | uuid | FK -> users.id, set null | |
| `changed_at` | timestamptz | not null | |

## 5. Giỏ hàng

### Bảng `cart`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `user_id` | uuid | not null, FK -> users.id, cascade, unique | Mỗi user một giỏ |
| `created_at`, `updated_at` | timestamptz | not null | |

### Bảng `cart_items`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `cart_id` | uuid | not null, FK -> cart.id, cascade | |
| `product_id` | uuid | not null, FK -> products.id, cascade | |
| `quantity` | integer | not null | |
| `price` | numeric(12,2) | not null | |
| `note` | text | nullable | |
| `created_at`, `updated_at` | timestamptz | not null | |
| Unique: (cart_id, product_id) | | | |

## 6. Bài viết

### Bảng `article_descriptions`

Tham chiếu nội dung markdown lưu ngoài (Cloudinary/storage).

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `content_id` | uuid | not null | Asset ID |
| `created_at`, `updated_at` | timestamptz | not null | |

### Bảng `articles`

| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|--------|
| `id` | uuid | PK | |
| `title` | varchar(255) | not null | |
| `excerpt` | text | not null | |
| `image_url` | varchar(255) | nullable | Cloudinary thumbnail |
| `is_published` | boolean | not null, default true | |
| `description_id` | uuid | FK -> article_descriptions.id, set null | |
| `author_id` | uuid | FK -> users.id, set null | |
| `created_at`, `updated_at` | timestamptz | not null | |
| `created_by`, `updated_by` | uuid | FK -> users.id, set null | |
