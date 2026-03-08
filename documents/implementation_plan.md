# SpringOne Implementation Plan

## Goal Description

Xây dựng website thương mại điện tử **SpringOne (SMLABVN)** giới thiệu và bán linh kiện điện tử. Giao diện hiện đại, đầy đủ chức năng giỏ hàng, đăng ký/đăng nhập, và khu vực admin quản lý sản phẩm, đơn hàng, khuyến mãi, bài viết. Dự án dùng Next.js 16 (App Router), Tailwind CSS v4, Shadcn UI (Radix), **Drizzle ORM + PostgreSQL** cho database, **JWT + cookie** cho auth, Cloudinary cho media, Vercel cho deployment. Thanh toán trực tuyến (Stripe, VNPay) để sau.

## User Review Required

> [!IMPORTANT]
>
> - Kiểm tra lại **Database Schema** (xem `documents/entities.md` và `src/db/schemas/`) đã đủ cho sản phẩm, đơn hàng, khuyến mãi, bài viết, giỏ hàng.
> - Checkout hiện thu thập thông tin giao hàng và tạo đơn với trạng thái phù hợp (vd. pending payment); chưa tích hợp cổng thanh toán trực tuyến — có chấp nhận được không?
> - Shadcn UI (wrapper Radix + Tailwind) đã được dùng làm thư viện UI chính.

## Kiến trúc & stack hiện tại

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS v4 + Shadcn UI (Radix UI primitives)
- **Database:** PostgreSQL (Drizzle ORM, biến `DATABASE_URI`)
- **Auth:** JWT (cookie `token`) + bcrypt; API: `/api/users/register`, `/api/users/login`, `/api/users/logout`
- **Media:** Cloudinary (upload ảnh sản phẩm, bài viết, nội dung mô tả)
- **Deployment:** Vercel
- **i18n:** next-intl (vi, en), route `[locale]`

## Cấu trúc đã triển khai

### `src/app/[locale]` (Routes)

- **Storefront:** `page.tsx` (trang chủ), `products/page.tsx`, `products/[id]/page.tsx`, `products/management/` (admin), `cart/page.tsx`, `checkout/page.tsx`, `orders/page.tsx`, `orders/[id]/page.tsx`, `orders/management/` (admin), `promotions/management/` (admin), `articles/page.tsx`, `articles/[id]/page.tsx`, `articles/management/` (admin), `profile/page.tsx`, `contact/page.tsx`
- **Auth:** `(auth)/login/page.tsx`, `(auth)/register/page.tsx`
- **Layout:** `[locale]/layout.tsx` (font, NextIntlClientProvider, Toaster, Analytics), `(storefront)/layout.tsx` (Header, Footer)

### `src/app/api` (Route Handlers)

- Health, users (register, login, logout, profile, change-password, upload-avatar), user-addresses, payment-methods
- products (public + admin CRUD, upload, upload-description), admin/categories
- carts, carts/items
- orders, admin/orders
- promotions/validate, admin/promotions
- articles (public + admin CRUD, upload-image, upload-content)

### `src/components`

- **ui/** Shadcn: button, input, card, badge, sheet, dropdown-menu, separator, dialog, tabs, carousel, pagination, avatar, sonner, loading
- **layout/** Header, Footer, UserNav, CartBadge
- **storefront/** ProductCard, AddToCartDrawer, ProductActions, ProductGallery, ProductDescriptionRenderer, HeroCarousel, Breadcrumbs, ArticleCard, ArticleContentRenderer
- **LanguageSwitcher** (i18n)

### `src/lib`

- api.ts (fetchApi), auth-guard.ts (verifyAuth, requireAdmin), format.ts, utils.ts, category-icons.tsx, rate-limit.ts

### `src/store`

- useAuthStore (Zustand, persist), useCartStore (Zustand, gọi API cart)

### Database (Drizzle)

- Schema trong `src/db/schemas/`: roles, users, user_addresses, categories, product_descriptions, products, reviews, inventory_logs, payment_methods, promotions, promotion_usages, orders, order_status_logs, order_items, cart, cart_items, article_descriptions, articles
- Migrations: `src/db/migrations/` (drizzle-kit generate / migrate)

### Middleware

- Logic trong **`proxy.ts`** (next-intl + bảo vệ route customer-only và admin-only); cần đảm bảo Next.js dùng đúng file (có thể đổi tên thành `middleware.ts` nếu cần).

## Verification

### Tự động

- `npm run lint`, `npm run build` để kiểm tra cấu hình và build.
- Có thể thêm script kiểm tra biến môi trường (DATABASE_URI, JWT_SECRET, Cloudinary, v.v.).

### Thủ công

1. **UI:** Chạy `npm run dev`, kiểm tra trang chủ, danh sách sản phẩm, chi tiết sản phẩm, giỏ hàng, checkout.
2. **Auth:** Đăng ký, đăng nhập, đăng xuất; kiểm tra cookie và redirect (customer vs admin).
3. **Admin:** Đăng nhập admin, thêm/sửa/xóa sản phẩm, upload ảnh Cloudinary; quản lý đơn hàng, khuyến mãi, bài viết.
4. **i18n:** Chuyển locale vi/en, kiểm tra link và nội dung dịch.
