# Backend & Infrastructure Document

## Overview
Dự án SpringOne (SMLABVN) vận hành theo hướng kiến trúc **BaaS (Backend as a Service)**, giảm thiểu việc phải tự build, host và duy trì server riêng. Trung tâm của Backend là Supabase.

## Tech Stack
- **Database:** PostgreSQL (thông qua Supabase)
- **Authentication:** Supabase Auth
- **Media Storage:** Cloudinary (tối ưu hình ảnh sản phẩm) / hoặc Supabase Storage
- **API Flow:** Next.js Server Actions / Route Handlers giao tiếp trực tiếp với Supabase qua SDK (`@supabase/ssr`).
- **Hosting/Deployment:** Vercel

## Kiến Trúc Luồng Dữ Liệu (Data Flow)

### 1. Data Fetching (Server-Side)
- Đối với các trang cần load data trước để tốt cho SEO (ví dụ: Trang chủ, Danh sách sản phẩm, Chi tiết sản phẩm): Sử dụng React Server Components.
- Khởi tạo client Supabase ở phía server: `createServerClient` trong `src/lib/supabase/server.ts`.
- Gọi hàm fetch data trực tiếp trong Component async.

### 2. Data Mutation (Server Actions)
- Khi user thực hiện thay đổi dữ liệu (Ví dụ: Đăng ký tài khoản, Thêm sản phẩm vào giỏ, Checkout, Admin xóa sản phẩm).
- Sử dụng Next.js Server Actions (khai báo `'use server'`).
- Việc này giúp xử lý logic nghiệp vụ và tương tác với Database một cách an toàn ở môi trường Node.js (ẩn giấu API keys).

### 3. Authentication Flow
- Đăng ký/Đăng nhập: Form submit gọi Server Action -> Gọi SDK Supabase Auth.
- Supabase trả về JWT Token và Next.js lưu token này vào HTTP-only Cookies.
- Mọi request tiếp theo (SSR hoặc Component), Supabase Client đọc JWT từ Cookies để định danh user.
- Middleware của Next.js (`middleware.ts`) chặn các route cần quyền auth (ví dụ: `/dashboard`, `/checkout`) nếu cookie không hợp lệ.

## Media Upload Flow
Do yêu cầu sử dụng Cloudinary cho hình ảnh sản phẩm:
1. Admin (ở Client) chọn hình.
2. Hình được gửi lên Next.js Server Action / Route Handler.
3. Server dùng Cloudinary Node SDK (hoặc API) đẩy hình lên Cloudinary.
4. Cloudinary trả về `secure_url`.
5. Server lưu URL này vào Supabase Database bảng `products`.
