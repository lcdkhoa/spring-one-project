# Components Documentation

## Overview

Dự án dùng component theo hướng **composition** và **Component-Driven Development** với **Shadcn UI**. Component chia làm: **Core UI (Shadcn)**, **Layout**, và **Custom App (storefront)**. Chỉnh sửa giao diện chung (border radius, màu nền) nên dùng CSS variables trong `src/app/css/globals.css` hoặc chỉnh trong từng file `src/components/ui/*`.

## 1. Core UI Components (Shadcn UI)

Thư mục: `src/components/ui/`

Các component nguyên thủy, tái sử dụng nhiều, không chứa business logic:

| File | Mô tả |
|------|--------|
| `button.tsx` | Nút với variants (default, destructive, outline, secondary, ghost, link) và sizes (default, sm, lg, icon) qua `cva`. |
| `input.tsx` | Ô nhập văn bản, hỗ trợ disabled, placeholder. |
| `card.tsx` | Card: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`. |
| `badge.tsx` | Nhãn (New, Discount, Status); variants: default, secondary, destructive, outline. |
| `sheet.tsx` | Panel trượt từ cạnh (slide-over), dùng cho menu mobile hoặc drawer giỏ hàng. |
| `dropdown-menu.tsx` | Menu thả xuống (Radix), keyboard & a11y. |
| `separator.tsx` | Đường kẻ phân cách. |
| `dialog.tsx` | Modal hộp thoại. |
| `tabs.tsx` | Tab chuyển nội dung. |
| `carousel.tsx` | Carousel (Embla). |
| `pagination.tsx` | Phân trang. |
| `avatar.tsx` | Avatar. |
| `sonner.tsx` | Toast thông báo (Sonner). |
| `loading.tsx` | UI loading. |

## 2. Layout Components

Thư mục: `src/components/layout/`

| Component | Mô tả |
|-----------|--------|
| `Header.tsx` | Header sticky: Logo (link `/`), thanh tìm kiếm (tablet/desktop), nav, icon Search (mobile), LanguageSwitcher, UserNav, CartBadge. |
| `Footer.tsx` | Chân trang: thông tin liên hệ, links, mạng xã hội. |
| `UserNav.tsx` | Menu user: đăng nhập/đăng ký hoặc dropdown tài khoản (profile, đơn hàng, đăng xuất); dùng useAuthStore. |
| `CartBadge.tsx` | Icon giỏ hàng kèm số lượng; dùng useCartStore. |

## 3. Component đa ngôn ngữ

| Component | Mô tả |
|-----------|--------|
| `LanguageSwitcher.tsx` | Chuyển locale (vi/en); dùng next-intl. |

## 4. Custom App Components (Storefront)

Thư mục: `src/components/storefront/`

| Component | Mô tả |
|-----------|--------|
| `ProductCard.tsx` | Card 1 sản phẩm: ảnh, tên, giá, % giảm (nếu có originalPrice), rating, nút "Add to Cart" mở AddToCartDrawer; dùng useAuthStore, useTranslations; link tới `/products/[id]`. |
| `AddToCartDrawer.tsx` | Drawer (Sheet) thêm vào giỏ: chọn số lượng, ghi chú; gọi API giỏ qua useCartStore. |
| `ProductActions.tsx` | Khu vực hành động trên trang chi tiết sản phẩm (thêm giỏ, v.v.). |
| `ProductGallery.tsx` | Gallery ảnh sản phẩm. |
| `ProductDescriptionRenderer.tsx` | Render nội dung mô tả sản phẩm (markdown/HTML). |
| `HeroCarousel.tsx` | Carousel hero trang chủ. |
| `Breadcrumbs.tsx` | Breadcrumb điều hướng. |
| `ArticleCard.tsx` | Card hiển thị 1 bài viết. |
| `ArticleContentRenderer.tsx` | Render nội dung bài viết (markdown/HTML). |

## 5. Stores (Zustand)

Thư mục: `src/store/`

| Store | Mô tả |
|-------|--------|
| `useAuthStore.ts` | `user`, `isAuthenticated`, `setAuth(user)`, `clearAuth()`; persist trong localStorage (key `auth-storage`). |
| `useCartStore.ts` | `cart`, `isLoading`, `isMutating`, `fetchCart()`, `addToCart()`, `updateItem()`, `removeItem()`; gọi API `/api/carts` và `/api/carts/items/[id]`. |
