# Frontend Architecture Document

## Overview

Dự án SpringOne (SMLABVN) dùng **Next.js 16 (App Router)** với TypeScript. Website thương mại điện tử linh kiện điện tử, yêu cầu giao diện tải nhanh, SEO tốt và trải nghiệm người dùng mượt mà. Routing có **đa ngôn ngữ** qua segment `[locale]` và **next-intl**.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **UI Components:** Shadcn UI (Radix UI primitives)
- **Icons:** Lucide React
- **i18n:** next-intl (locales: `vi`, `en`; default: `vi`)
- **State (client):** Zustand (auth, cart)

## Cấu trúc thư mục (App Router)

Route gốc nằm dưới `src/app/[locale]/` để mọi trang đều có locale. Các route group không thay đổi path (chỉ layout).

```text
src/app/
└── [locale]/
    ├── layout.tsx              # Root: font, globals.css, NextIntlClientProvider, Toaster, Analytics
    ├── (storefront)/            # Cửa hàng (Header + Footer)
    │   ├── layout.tsx
    │   ├── page.tsx             # / (Trang chủ)
    │   ├── loading.tsx
    │   ├── products/
    │   │   ├── page.tsx         # /products
    │   │   ├── [id]/page.tsx    # /products/[id]
    │   │   └── management/      # Admin quản lý sản phẩm
    │   │       ├── page.tsx
    │   │       └── ProductManagementClient.tsx
    │   ├── cart/page.tsx        # /cart
    │   ├── checkout/page.tsx    # /checkout
    │   ├── orders/
    │   │   ├── page.tsx         # /orders (danh sách đơn)
    │   │   ├── [id]/page.tsx    # /orders/[id]
    │   │   └── management/       # Admin quản lý đơn
    │   ├── promotions/management/  # Admin khuyến mãi
    │   ├── articles/
    │   │   ├── page.tsx         # /articles
    │   │   ├── [id]/page.tsx
    │   │   └── management/      # Admin bài viết
    │   ├── profile/page.tsx    # /profile
    │   └── contact/page.tsx    # /contact
    │
    ├── (auth)/
    │   ├── layout.tsx
    │   ├── loading.tsx
    │   ├── login/page.tsx       # /login
    │   └── register/page.tsx    # /register
    │
    └── ...
```

**Lưu ý:** Điều hướng và link phải dùng `Link`, `useRouter`, `usePathname` từ `@/i18n/routing` để giữ locale.

## Styling

- **Utility-first:** Tailwind CSS; hạn chế custom CSS (dùng trong `globals.css` khi cần).
- **Design system:** Biến CSS và theme Shadcn UI (`background`, `foreground`, `primary`, `muted`, …) để dễ hỗ trợ Dark/Light mode.
- **Responsive:** Breakpoint Tailwind (`sm`, `md`, `lg`, `xl`, `2xl`), ưu tiên mobile first.

## State management

- **Server state:** Server Components + Drizzle `db` cho data từ DB; client gọi API qua `fetchApi` cho mutation.
- **Client state (global):**
  - **Zustand:** `src/store/useAuthStore.ts` (user, isAuthenticated, setAuth, clearAuth; persist localStorage); `src/store/useCartStore.ts` (cart, fetchCart, addToCart, updateItem, removeItem; gọi API giỏ hàng).
- **Client state (local):** `useState`, `useReducer` trong từng component.

## Performance & SEO

- Tận dụng Server Components để giảm bundle client.
- Dùng `<Image />` của Next.js (cấu hình domain Cloudinary trong `next.config.ts` nếu dùng).
- Metadata (title, description) cho từng route khi cần SEO.
