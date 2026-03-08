# Hướng dẫn Đa ngôn ngữ (Multi-language)

Dự án dùng **next-intl** cho đa ngôn ngữ trên Next.js App Router. URL có thể có prefix locale tùy cấu hình; mọi link và điều hướng nên dùng API từ `@/i18n/routing` để giữ đúng locale.

## 1. Cấu trúc thư mục i18n

- **`src/i18n/routing.ts`**  
  Định nghĩa `locales` (vd. `["vi", "en"]`), `defaultLocale` (vd. `"vi"`), `localePrefix` (vd. `"as-needed"`). Export `Link`, `redirect`, `usePathname`, `useRouter`, `getPathname` từ `createNavigation(routing)` — dùng các API này thay cho `next/link` và `next/navigation` khi cần giữ locale.

- **`src/i18n/request.ts`**  
  Cấu hình `getRequestConfig`: chọn locale cho request và load file messages tương ứng (vd. `messages/${locale}.json`).

- **`messages/`** (ở root project)  
  File dịch theo locale:
  - `messages/vi.json`
  - `messages/en.json`

## 2. Thêm ngôn ngữ mới

Ví dụ thêm `jp` (Tiếng Nhật):

1. **Cập nhật `src/i18n/routing.ts`**  
   Thêm `"jp"` vào `locales`:
   ```typescript
   export const routing = defineRouting({
     locales: ["vi", "en", "jp"],
     defaultLocale: "vi",
     localePrefix: "as-needed",
   });
   ```

2. **Tạo file dịch**  
   Tạo `messages/jp.json` với cấu trúc giống `vi.json` / `en.json`.

3. **Middleware**  
   Nếu dùng middleware cho auth/locale (hiện tại trong `proxy.ts`), cập nhật mảng `LOCALES` cho khớp với `routing.locales` để strip locale đúng.

## 3. Sử dụng trong code

### Server Components

Dùng `getTranslations` hoặc `useTranslations` từ `next-intl` (server dùng `getTranslations`):

```tsx
import { getTranslations } from "next-intl/server";

export default async function Page() {
  const t = await getTranslations("Namespace");
  return <h1>{t("key")}</h1>;
}
```

### Client Components

Đã bọc trong `NextIntlClientProvider` ở `src/app/[locale]/layout.tsx`, nên có thể dùng `useTranslations`:

```tsx
"use client";
import { useTranslations } from "next-intl";

export function ClientPart() {
  const t = useTranslations("Namespace");
  return <span>{t("key")}</span>;
}
```

### Điều hướng (Navigation)

Dùng `Link`, `useRouter`, `usePathname`, `redirect`, `getPathname` từ `@/i18n/routing`:

```tsx
import { Link, useRouter, usePathname } from "@/i18n/routing";

<Link href="/about">Giới thiệu</Link>
```

## 4. Cấu hình kỹ thuật

- **`next.config.ts`**  
  Dùng `createNextIntlPlugin()` (hoặc tương đương) và wrap config với `withNextIntl(...)`.

- **Static params**  
  Trong `src/app/[locale]/layout.tsx`, `generateStaticParams` trả về `routing.locales.map(locale => ({ locale }))` để build từng locale.

- **Middleware**  
  Logic locale (và auth redirect) nằm trong `proxy.ts`; Next.js thường mong đợi file tên `middleware.ts` ở root hoặc `src/`, nên nếu cần thì export middleware từ file đó (hoặc đổi tên `proxy.ts` thành `middleware.ts`).
