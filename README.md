# SpringOne (SMLABVN)

Website thương mại điện tử giới thiệu và bán linh kiện điện tử. Giao diện hiện đại với đầy đủ chức năng giỏ hàng, đăng ký/đăng nhập, thanh toán và khu vực admin quản lý sản phẩm, đơn hàng, khuyến mãi, bài viết.

## Công nghệ sử dụng

- **Framework:** Next.js 16 (App Router)
- **Giao diện:** Tailwind CSS v4, Shadcn UI (Radix UI)
- **Database:** PostgreSQL + Drizzle ORM
- **Xác thực:** JWT (cookie) + bcrypt
- **Media:** Cloudinary
- **Đa ngôn ngữ:** next-intl (vi, en)
- **Deployment:** Vercel

## Yêu cầu hệ thống

- **Node.js** 22 trở lên
- **PostgreSQL** (local hoặc cloud)
- **npm**, **yarn**, **pnpm** hoặc **bun**

## Cài đặt và khởi động

### 1. Clone và cài đặt dependencies

```bash
# Clone repository (nếu chưa có)
git clone <repository-url>
cd project_spring_one

# Cài đặt dependencies
npm install
```

### 2. Cấu hình biến môi trường

Tạo file `.env` trong thư mục gốc với nội dung:

```env
# Database (bắt buộc)
DATABASE_URI=postgresql://user:password@localhost:5432/springone

# JWT (bắt buộc cho đăng nhập)
JWT_SECRET=your-secret-key-at-least-32-chars

# Cloudinary (bắt buộc cho upload ảnh)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

> **Lưu ý:** Không commit file `.env` lên Git. Có thể tạo `.env.example` làm mẫu (không chứa giá trị thật).

### 3. Thiết lập Database

Tạo database PostgreSQL và chạy migration:

```bash
# Sinh file migration từ schema (nếu đã thay đổi schema)
npx drizzle-kit generate

# Áp dụng migration lên database
npx drizzle-kit migrate
```

### 4. Chạy ứng dụng

```bash
# Chế độ development
npm run dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000). Ứng dụng sẽ tự chuyển hướng theo locale (ví dụ: `/vi` hoặc `/en`).

### 5. Build và chạy production

```bash
# Build
npm run build

# Chạy production
npm run start
```

## Cấu trúc dự án chính

```
src/
├── app/
│   ├── [locale]/          # Trang giao diện (vi/en)
│   │   ├── (storefront)/  # Trang chủ, sản phẩm, giỏ hàng, checkout, đơn hàng...
│   │   └── (auth)/       # Đăng nhập, đăng ký
│   └── api/              # API Route Handlers
├── components/            # UI components (Shadcn, layout, storefront)
├── db/                    # Drizzle schema, migrations
├── lib/                   # Auth, format, API helpers
├── store/                 # Zustand (auth, cart)
└── i18n/                  # Cấu hình đa ngôn ngữ
```

## Tài liệu tham khảo

- [Hướng dẫn sử dụng Backend API](documents/be_usage_guide.md) — Mô tả các API endpoint
- [Hướng dẫn sử dụng Frontend](documents/fe_usage_guide.md) — Chức năng từng trang
- [Hướng dẫn Database](documents/database_guide.md) — Drizzle ORM, schema, migration
- [Kế hoạch triển khai](documents/implementation_plan.md) — Tổng quan kiến trúc

## Scripts có sẵn

| Lệnh | Mô tả |
|------|-------|
| `npm run dev` | Chạy development server |
| `npm run build` | Build production |
| `npm run start` | Chạy production server |
| `npm run lint` | Kiểm tra lint |
| `npm run format` | Format code với Prettier |

## Kiểm tra nhanh

- **API Health:** `GET /api/health` — Kiểm tra kết nối database
- **Trang chủ:** `/` hoặc `/vi`, `/en`
- **Admin:** Đăng nhập với tài khoản có `roleCode === "admin"` để truy cập các trang quản lý
