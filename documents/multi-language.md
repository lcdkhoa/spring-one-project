# Hướng dẫn Đa ngôn ngữ (Multi-language)

Dự án này sử dụng thư viện `next-intl` để hỗ trợ đa ngôn ngữ cho Next.js (App Router). Dưới đây là cấu trúc và cách triển khai.

## 1. Cấu trúc Thư mục i18n

Các file quan trọng liên quan đến i18n nằm trong `src/i18n/`:

-   `routing.ts`: Định nghĩa danh sách các ngôn ngữ hỗ trợ (`locales`), ngôn ngữ mặc định (`defaultLocale`), và cấu hình URL.
-   `request.ts`: Cấu hình để nạp file ngôn ngữ (JSON) tương ứng dựa trên locale hiện tại.

Các file dịch thuật nằm trong thư mục `messages/`:
-   `en.json`: Nội dung tiếng Anh.
-   `vi.json`: Nội dung tiếng Việt.

## 2. Cách thêm một ngôn ngữ mới

Để thêm một ngôn ngữ mới (ví dụ: `jp` - Tiếng Nhật):

1.  **Cập nhật `src/i18n/routing.ts`**:
    Thêm `"jp"` vào mảng `locales`.
    ```typescript
    export const routing = defineRouting({
      locales: ["vi", "en", "jp"], // Thêm "jp"
      defaultLocale: "vi",
      // ...
    });
    ```

2.  **Tạo file dịch thuật**:
    Tạo file `messages/jp.json` với cấu trúc tương tự các file hiện có.

3.  **Cập nhật Middleware (nếu cần)**:
    Trong `src/middleware.ts`, đảm bảo matcher bao gồm ngôn ngữ mới nếu bạn viết thủ công (hiện tại matcher đã hỗ trợ tự động thông qua regex).

## 3. Cách sử dụng trong Code

### 3.1. Server Components
Sử dụng `useTranslations` từ `next-intl`.

```tsx
import { useTranslations } from 'next-intl';

export default function MyComponent() {
  const t = useTranslations('HomePage');
  return <h1>{t('title')}</h1>;
}
```

### 3.2. Client Components
Bạn cần bọc các Client Components trong `NextIntlClientProvider` (đã được thiết lập sẵn trong `layout.tsx`). Cách dùng tương tự Server Components.

### 3.3. Điều hướng (Navigation)
Sử dụng `Link`, `useRouter`, `usePathname` từ `@/i18n/routing` thay vì từ `next/link` hay `next/navigation` để đảm bảo locale luôn được giữ trên URL.

```tsx
import { Link } from '@/i18n/routing';

<Link href="/about">Giới thiệu</Link>
```

## 4. Cấu hình Kỹ thuật quan trọng

-   **`next.config.ts`**: Sử dụng `createNextIntlPlugin` để tích hợp vào quá trình build của Next.js.
-   **Dynamic Rendering**: Trong `layout.tsx`, hàm `generateStaticParams` được dùng để tạo sẵn các route cho từng ngôn ngữ lúc build time.
-   **Locale Detection**: Được xử lý tự động bởi Middleware dựa trên Header hoặc URL.
