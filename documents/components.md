# Components Documentation

## Overview
Dự án sử dụng phương pháp xây dựng Component theo hướng Composition (Lắp ghép) và Component-Driven Development thông qua Shadcn UI. Component được chai làm hai loại chính: Standard UI Primitives và Custom App Components.

## 1. Core UI Components (Shadcn UI)
Thư mục: `src/components/ui/`

Đây là các component "nguyên thủy", thấp cấp nhất, được dùng lại nhiều lần. Không được chứa logic business.
- **`button.tsx`**: Component Nút (Button). Hỗ trợ nhiều variants (`default`, `destructive`, `outline`, `secondary`, `ghost`, `link`) và sizes (`default`, `sm`, `lg`, `icon`) thông qua thư viện `class-variance-authority` (cva).
- **`input.tsx`**: Field nhập văn bản chuẩn. Hỗ trợ disabled states, placeholder.
- **`card.tsx`**: Các thành phần tạo nên Card (Box có border, padding, shadow). Gồm `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
- **`badge.tsx`**: Component hiển thị nhãn (New, Discount, Status). Hỗ trợ variants (`default`, `secondary`, `destructive`, `outline`).
- **`sheet.tsx`**: Tương tự như Modal nhưng trượt ra từ lề màn hình (Slide-over). Thường dùng cho Mobile Navigation Menu hoặc Giỏ Hàng (Cart Sidebar).
- **`dropdown-menu.tsx`**: Menu dạng thả xuống, được cấu hình bằng Radix UI để xử lý keyboard navigation và accessilibility. Dùng cho mục Account dropdown.
- **`separator.tsx`**: Đường kẻ chia cách nội dung (Visual divider).

> **Quy tắc:** Mọi chỉnh sửa về hiển thị (như Border radius mặc định, màu nền) của các component này cần được định nghĩa ở `src/app/css/globals.css` thông qua CSS Variables hoặc sửa trực tiếp trong file gốc ở thư mục `ui/`.

## 2. Layout Components
Thư mục: `src/components/layout/`

Cấu trúc định hình layout của ứng dụng:
- **`Header.tsx`**: Thanh trạng thái phía trên. Chứa:
  - Logo (link về home `/)
  - Thanh tìm kiếm (chỉ hiện trên Tablet/Desktop).
  - Navigation links.
  - Các Icon điều hướng: Search (Mobile), Cart (có badge theo dõi số lượng), User (Login/Account menu).
- **`Footer.tsx`**: Phần chân trang chứa thông tin liên hệ, links, social media.

## 3. Custom App Components
Thư mục: `src/components/storefront/`, `src/components/admin/`

Tái sử dụng các `ui` component để tạo ra các component phức tạp có chứa business logic đặc thù cho dự án:

### `ProductCard.tsx`
- **Mô tả:** Card hiển thị nhanh thông tin 1 linh kiện.
- **Prop:** Gồm `product` (Object chứa ID, Tên, Giá bán, Hình ảnh bìa, Danh mục, Nhãn Sale/Mới).
- **Logic:**
  - Tự động tính toán hiển thị thẻ `% Discount` nếu có `originalPrice`.
  - Hiển thị giá VND format (`Intl.NumberFormat`).
  - Bao bọc toàn bộ card hoặc title bằng `<Link href="/products/[id]">`.
  - Có nút "Add to Cart" bọc dưới cùng gọi dispatch chức năng thêm vào giỏ hàng cục bộ.
