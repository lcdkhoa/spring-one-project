# Database Entities Documentation

## Overview
Tài liệu định nghĩa cấu trúc dữ liệu cho dự án SpringOne lưu trữ trên hệ quản trị CSDL PostgreSQL qua Supabase. Thiết kế tuân theo quan hệ (Relational DB) để đảm bảo tính nhất quán (ACID).

## 1. User Profiles
Supabase cung cấp sẵn bảng `auth.users`. Thay vì tác động vào đó, ta tạo một public bảng `profiles` liên kết với `auth.users` bằng ID thông qua triggers.

### Bảng `public.profiles`
Lưu trữ thông tin hồ sơ của người dùng và Decentralization (phân quyền).

| Cột | Data Type | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK, FK -> `auth.users.id` | Mã định danh User, primary key |
| `full_name` | text | nullable | Họ tên đầy đủ |
| `avatar_url` | text | nullable | Đường dẫn hình ảnh đại diện |
| `role` | text | check: `in ('customer', 'admin')` | Phân quyền. Trị số mặc định: `customer` |
| `created_at` | timestamp | default value | Thời gian tạo profile |

## 2. Store Products (Linh kiện)
Entities đại diện cho danh sách các sản phẩm điện tử.

### Bảng `public.products`

| Cột | Data Type | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK, default `uuid_generate_v4()` | Mã định danh sản phẩm |
| `name` | text | not null | Tên sản phẩm |
| `slug` | text | unique, not null | Tên URL thân thiện phục vụ SEO (vd: `arduino-uno`) |
| `description` | text | nullable | Mô tả chi tiết chức năng/thông số |
| `price_vnd` | integer | not null, >= 0 | Giá bán mặc định (đồng Việt Nam) |
| `original_price` | integer | nullable, > `price_vnd` | Giá gốc (để hiển thị khuyến mãi nếu có) |
| `image_url` | text | nullable | URL ảnh chính từ Cloudinary |
| `stock_quantity` | integer | default 0 | Tồn kho (số lượng hiện có) |
| `category` | text | not null | Tên danh mục/phân loại |
| `is_featured` | boolean | default false | Đánh dấu hiển thị ở trang chủ "Featured Products" |
| `created_at` | timestamp | default value | Thời điểm bắt đầu bán |

## 3. Order Management (Đơn đặt hàng)
Mối quan hệ 1-Nhiều (1 User có nhiều Đơn hàng, 1 Đơn có nhiều Sản phẩm thông qua bảng trung gian).

### Bảng `public.orders`
Chứa thông tin tống quát về đơn hàng và thông tin khách hàng (đề phòng user đã xóa account hoặc đổi địa chỉ).

| Cột | Data Type | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK | Định dạng mã đơn hàng |
| `user_id` | uuid | FK -> `profiles.id`, nullable | Người đặt đơn (null nếu Guess checkout sau này) |
| `status` | text | check: `pending, processing, shipping, completed, cancelled` | Tình trạng đơn hàng |
| `total_amount_vnd`| integer | not null | Tổng giá trị hóa đơn |
| `shipping_name` | text | not null | Tên người nhận |
| `shipping_address`| text | not null | Địa chỉ giao hàng đầy đủ |
| `phone_number` | text | not null | Số điện thoại liên lạc |
| `notes` | text | nullable | Ghi chú của khách hàng |
| `created_at` | timestamp | default value | Ngày đặt đơn |

### Bảng `public.order_items`
Bảng trung gian, chi tiết từng sản phẩm bên trong Order. Khắc phục vấn đề "giá sản phẩm thay đổi trong tương lai".

| Cột | Data Type | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | uuid | PK | ID dòng (Row ID) |
| `order_id` | uuid | FK -> `orders.id` | Thuộc về đơn hàng nào |
| `product_id` | uuid | FK -> `products.id` | Mã SP là gì |
| `quantity` | integer | not null, > 0 | Số lượng đã đặt |
| `price_at_time` | integer | not null, >= 0 | **(Quan trọng)** Giá lưu vết tại thời điểm đang đặt hàng. Nếu admin thay đổi giá ở bảng `products` sau này, bill cũ không bị ảnh hưởng. |
