# Frontend Architecture Document

## Overview
Dự án SpringOne (SMLABVN) sử dụng Next.js 16 (App Router) làm framework chính cho Frontend. Đây là một website thương mại điện tử chuyên bán linh kiện điện tử, yêu cầu giao diện tải nhanh, SEO tốt và trải nghiệm người dùng mượt mà.

## Tech Stack
- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **UI Components:** Shadcn UI (dựa trên Radix UI primitives)
- **Icons:** Lucide React

## Cấu Trúc Thư Mục (App Router)
Dự án sử dụng cơ chế Route Groups của Next.js để tách biệt các layout mà không ảnh hưởng đến URL path.

```text
src/
└── app/
    ├── (storefront)/        # Routing cho phía người mua hàng
    │   ├── layout.tsx       # Layout chính gồm Header, Footer
    │   ├── page.tsx         # / (Home page)
    │   ├── products/        # /products (Danh sách sản phẩm)
    │   └── cart/            # /cart (Giỏ hàng & Checkout)
    │
    ├── (auth)/              # Routing cho xác thực người dùng
    │   ├── layout.tsx       # Layout tối giản cho Auth
    │   ├── login/           # /login
    │   └── register/        # /register
    │
    ├── (admin)/             # Routing cho Admin Panel (Dashboard)
    │   ├── layout.tsx       # Layout có Sidebar quản trị
    │   └── dashboard/       # /dashboard
    │
    └── layout.tsx           # Root layout chứa global CSS và Font
```

## Styling Strategy
- **Utility-First:** Sử dụng Tailwind CSS để style trực tiếp trên class. Không viết custom CSS trừ khi thực sự cần thiết (trong `globals.css`).
- **Design System:** Tận dụng hệ thống màu sắc và biến CSS của Shadcn UI (`background`, `foreground`, `primary`, `muted`, etc.) giúp việc support Dark Mode/Light Mode dễ dàng trong tương lai.
- **Responsive:** Sử dụng các breakpoint mặc định của Tailwind (`sm`, `md`, `lg`, `xl`, `2xl`). Ưu tiên thiết kế Mobile First.

## State Management (Dự kiến)
- **Server State:** Next.js App Router (Server Components & `fetch` caching) kết hợp cùng Supabase SSR.
- **Client State (Global):** Sử dụng Zustand hoặc Context API cho các state dùng chung như trạng thái Giỏ hàng (Cart) hoặc User Session (nếu cần quản lý phức tạp ở client).
- **Client State (Local):** `useState`, `useReducer` của React.

## Performance & SEO
- Tận dụng tối đa Server Components của Next.js để giảm bundle size gửi xuống client.
- Sử dụng `<Image />` của Next.js thay vì thẻ `<img>` truyền thống (cần cấu hình domain của Cloudinary trong `next.config.ts`).
- Định nghĩa Metadata (Title, Description) cho từng route để tối ưu SEO.
