# Hướng dẫn sử dụng Route (Usage Guide)

Tài liệu mô tả cách sử dụng từng **trang (page)** và **API endpoint** trong dự án SpringOne. URL trang có thể có prefix locale (vd. `/vi/`, `/en/`) tùy cấu hình next-intl; API luôn gọi không có locale (vd. `/api/...`).

**Xác thực API:** Các route yêu cầu đăng nhập sẽ kiểm tra cookie `token` (JWT). Gửi request kèm cookie (same-origin) hoặc không cần header đặc biệt khi gọi từ cùng domain. Admin route yêu cầu user có `roleCode === "admin"`.

---

## 1. Trang giao diện (Page routes)

Các URL dưới đây là path sau khi bỏ locale (nếu có). Dùng `Link` từ `@/i18n/routing` để giữ locale.

| Path | Mô tả | Quyền truy cập |
|------|--------|-----------------|
| `/` | Trang chủ: hero, danh mục, sản phẩm nổi bật | Công khai |
| `/products` | Danh sách sản phẩm (lọc, tìm kiếm, phân trang) | Công khai |
| `/products/[id]` | Chi tiết sản phẩm | Công khai |
| `/cart` | Giỏ hàng | Đăng nhập (customer) |
| `/checkout` | Thanh toán / đặt hàng | Đăng nhập (customer) |
| `/orders` | Danh sách đơn hàng của tôi | Đăng nhập (customer) |
| `/orders/[id]` | Chi tiết đơn hàng | Đăng nhập (customer, chỉ xem đơn của mình) |
| `/orders/management` | Quản lý đơn hàng (admin) | Admin |
| `/promotions/management` | Quản lý khuyến mãi | Admin |
| `/articles` | Danh sách bài viết | Công khai |
| `/articles/[id]` | Chi tiết bài viết | Công khai |
| `/articles/management` | Quản lý bài viết | Admin |
| `/products/management` | Quản lý sản phẩm | Admin |
| `/profile` | Hồ sơ cá nhân, địa chỉ, đổi mật khẩu, avatar | Đăng nhập |
| `/contact` | Liên hệ | Công khai |
| `/login` | Đăng nhập | Công khai |
| `/register` | Đăng ký | Công khai |

---

## 2. API – Sức khỏe & Công khai

### `GET /api/health`

- **Mô tả:** Kiểm tra kết nối database (ping).
- **Auth:** Không.
- **Response 200:** `{ status: "ok", message: "...", duration: "..." }`
- **Response 500:** `{ status: "error", message: "..." }`

### `GET /api/payment-methods`

- **Mô tả:** Lấy danh sách phương thức thanh toán (dùng cho checkout).
- **Auth:** Không.
- **Response 200:** `{ data: PaymentMethod[] }`

---

## 3. API – Người dùng (Auth & Profile)

### `POST /api/users/register`

- **Mô tả:** Đăng ký tài khoản mới (role mặc định: user).
- **Auth:** Không.
- **Rate limit:** 5 request / phút / IP.
- **Body (JSON):**
  - `username` (string, 3–50 ký tự, chỉ chữ, số, `_`)
  - `password` (string, 6–128 ký tự)
  - `email` (string, email hợp lệ)
  - `firstName`, `lastName` (string, tùy chọn, max 100)
  - `phone` (string, tùy chọn, max 20)
  - `gender` (string, tùy chọn, max 10)
- **Response 201:** `{ message: "...", user: User }`
- **Lỗi:** 400 (validation), 409 (username/email đã tồn tại), 429 (rate limit)

### `POST /api/users/login`

- **Mô tả:** Đăng nhập; trả về user và set cookie `token` (JWT, HttpOnly).
- **Auth:** Không.
- **Rate limit:** 5 request / phút / IP.
- **Body (JSON):**
  - `identifier` (string): username hoặc email
  - `password` (string)
- **Response 200:** `{ message: "Login successful", user: User }`; cookie `token` được set.
- **Lỗi:** 400 (thiếu field), 401 (sai thông tin), 429

### `POST /api/users/logout`

- **Mô tả:** Đăng xuất; xóa cookie `token`.
- **Auth:** Không (gọi để clear cookie).
- **Response 200:** `{ message: "Logout successful" }`

### `GET /api/users/profile`

- **Mô tả:** Lấy thông tin hồ sơ user đang đăng nhập.
- **Auth:** Cần token.
- **Response 200:** `{ data: User }` (không có trường password)

### `PATCH /api/users/profile`

- **Mô tả:** Cập nhật hồ sơ (firstName, lastName, gender, phone).
- **Auth:** Cần token.
- **Rate limit:** 10 request / phút / IP.
- **Body (JSON), tất cả tùy chọn:**
  - `firstName`, `lastName` (string, max 50)
  - `gender` (`"M"` | `"F"` | `"O"`)
  - `phone` (string, max 20, format số)
- **Response 200:** `{ data: User }`
- **Lỗi:** 400 (validation), 404 (user not found), 429

### `PATCH /api/users/profile/change-password`

- **Mô tả:** Đổi mật khẩu.
- **Auth:** Cần token.
- **Rate limit:** 5 request / 15 phút / IP.
- **Body (JSON):**
  - `currentPassword` (string)
  - `newPassword` (string, 6–128 ký tự)
  - `confirmPassword` (string, phải trùng `newPassword`)
- **Response 200:** `{ message: "Password changed successfully" }`
- **Lỗi:** 400 (sai mật khẩu hiện tại, mật khẩu mới trùng cũ, confirm không khớp), 404, 429

### `POST /api/users/profile/upload-avatar`

- **Mô tả:** Upload ảnh đại diện (FormData); lưu lên Cloudinary và cập nhật `avatarUrl` user.
- **Auth:** Cần token.
- **Rate limit:** 10 request / giờ / IP.
- **Body:** `FormData`, field `avatar` (File). Loại: JPEG, PNG, WebP, GIF; tối đa 5MB.
- **Response 200:** `{ data: User }` (có `avatarUrl` mới)
- **Lỗi:** 400 (không file / sai loại / quá dung lượng), 429

---

## 4. API – Địa chỉ giao hàng

### `GET /api/user-addresses`

- **Mô tả:** Lấy danh sách địa chỉ của user.
- **Auth:** Cần token.
- **Response 200:** `{ data: UserAddress[] }`

### `POST /api/user-addresses`

- **Mô tả:** Thêm địa chỉ mới.
- **Auth:** Cần token.
- **Rate limit:** 20 request / phút / IP.
- **Body (JSON):**
  - `recipientName` (string, 1–100)
  - `phone` (string, 1–20)
  - `addressLine` (string, bắt buộc)
  - `district`, `province` (string, tùy chọn, max 100)
  - `isDefault` (boolean, tùy chọn, default false)
- **Response 201:** `{ data: UserAddress }`

### `PATCH /api/user-addresses/[id]`

- **Mô tả:** Cập nhật địa chỉ (chỉ địa chỉ thuộc user đăng nhập).
- **Auth:** Cần token.
- **Rate limit:** 20 request / phút / IP.
- **Body (JSON), tất cả tùy chọn:** `recipientName`, `phone`, `addressLine`, `district`, `province`, `isDefault`
- **Response 200:** `{ data: UserAddress }`
- **Lỗi:** 403 (không sở hữu địa chỉ), 404, 429

### `DELETE /api/user-addresses/[id]`

- **Mô tả:** Xóa địa chỉ (chỉ địa chỉ thuộc user).
- **Auth:** Cần token.
- **Rate limit:** 10 request / phút / IP.
- **Response 200:** `{ message: "Address deleted successfully" }`
- **Lỗi:** 403, 404, 429

---

## 5. API – Sản phẩm (công khai)

### `GET /api/products`

- **Mô tả:** Danh sách sản phẩm đang active; hỗ trợ phân trang, lọc danh mục, tìm kiếm.
- **Auth:** Không.
- **Query:**
  - `page` (number, default 1)
  - `limit` (number, 1–100, default 12)
  - `categoryId` (uuid, tùy chọn)
  - `search` (string, max 200, tùy chọn)
- **Response 200:** `{ data: Product[], pagination: { page, limit, total, totalPages } }`

---

## 6. API – Giỏ hàng

### `GET /api/carts`

- **Mô tả:** Lấy giỏ hàng của user (nếu chưa có thì trả về `{ items: [] }`).
- **Auth:** Cần token.
- **Response 200:** `{ data: Cart | { items: [] } }` (Cart gồm id, userId, items với product)

### `POST /api/carts`

- **Mô tả:** Thêm sản phẩm vào giỏ (tạo giỏ nếu chưa có; nếu đã có item cùng product thì cộng dồn tùy logic backend).
- **Auth:** Cần token.
- **Body (JSON):**
  - `productId` (uuid)
  - `quantity` (number, integer ≥ 1, default 1)
  - `note` (string, tùy chọn, max 500)
- **Response 201:** `{ data: Cart }`
- **Lỗi:** 400 (validation, hết tồn kho), 404 (sản phẩm không tồn tại hoặc inactive)

### `PATCH /api/carts/items/[id]`

- **Mô tả:** Cập nhật số lượng hoặc ghi chú của một dòng trong giỏ.
- **Auth:** Cần token.
- **Body (JSON), tùy chọn:** `quantity` (integer ≥ 1), `note` (string, max 500)
- **Response 200:** `{ data: Cart }`
- **Lỗi:** 400 (quantity > stock), 403 (item không thuộc giỏ user), 404

### `DELETE /api/carts/items/[id]`

- **Mô tả:** Xóa một dòng khỏi giỏ.
- **Auth:** Cần token.
- **Response 200:** `{ data: Cart }`
- **Lỗi:** 403, 404

---

## 7. API – Đơn hàng (customer)

### `GET /api/orders`

- **Mô tả:** Danh sách đơn hàng của user (phân trang).
- **Auth:** Cần token.
- **Query:** `page` (default 1), `limit` (1–50, default 20)
- **Response 200:** `{ data: Order[] }`

### `GET /api/orders/[id]`

- **Mô tả:** Chi tiết đơn hàng. User chỉ xem được đơn của mình; admin xem được mọi đơn.
- **Auth:** Cần token.
- **Response 200:** `{ data: Order }`
- **Lỗi:** 403 (không phải chủ đơn và không phải admin), 404

### `POST /api/orders`

- **Mô tả:** Tạo đơn hàng từ giỏ: chọn các cart item, nhập shipping + payment method (+ mã khuyến mãi nếu có). Backend trừ tồn kho, xóa item khỏi giỏ, ghi promotion usage.
- **Auth:** Cần token.
- **Body (JSON):**
  - `shippingName` (string, 1–100)
  - `phone` (string, 1–20)
  - `address` (string, bắt buộc)
  - `paymentMethodId` (uuid)
  - `promotionCode` (string, tùy chọn)
  - `note` (string, tùy chọn, max 1000)
  - `cartItemIds` (array uuid, ít nhất 1 phần tử) — các dòng giỏ được chọn để đặt
- **Response 201:** `{ data: Order }`
- **Lỗi:** 400 (giỏ trống, không chọn item hợp lệ, hết tồn kho, mã khuyến mãi không hợp lệ / đã dùng / không đủ min order, payment method không tồn tại)

---

## 8. API – Khuyến mãi (customer)

### `POST /api/promotions/validate`

- **Mô tả:** Kiểm tra mã khuyến mãi và tính số tiền giảm cho một đơn (theo `orderAmount`).
- **Auth:** Cần token.
- **Body (JSON):**
  - `code` (string, 1–50)
  - `orderAmount` (number, > 0)
- **Response 200:** `{ data: { id, code, discountType, discountValue, maxDiscount, discountAmount } }`
- **Lỗi:** 400 (mã không hợp lệ / hết hạn / đã dùng / không đủ min order / hết lượt dùng)

---

## 9. API – Bài viết (công khai)

### `GET /api/articles`

- **Mô tả:** Danh sách bài viết đã publish; phân trang và tìm kiếm.
- **Auth:** Không.
- **Query:** `page` (default 1), `limit` (1–50, default 12), `search` (string, max 200, tùy chọn)
- **Response 200:** `{ data: Article[], pagination: { page, limit, total, totalPages } }`

### `GET /api/articles/[id]`

- **Mô tả:** Chi tiết bài viết (chỉ trả về nếu `isPublished`).
- **Auth:** Không.
- **Response 200:** `{ data: Article }`
- **Lỗi:** 404 (không tồn tại hoặc chưa publish)

---

## 10. API – Admin: Sản phẩm

### `GET /api/admin/products`

- **Mô tả:** Danh sách sản phẩm (bao gồm inactive) cho admin; có phân trang, lọc category, search.
- **Auth:** Admin.
- **Query:** `page`, `limit` (1–500, default 20), `categoryId`, `search`
- **Response 200:** `{ data: Product[], pagination: { page, limit, total, totalPages } }`

### `POST /api/admin/products`

- **Mô tả:** Tạo sản phẩm mới.
- **Auth:** Admin.
- **Body (JSON):**
  - Bắt buộc: `sku`, `code`, `name`, `price` (number ≥ 0), `categoryId` (uuid)
  - Tùy chọn: `brand`, `stock` (default 0), `imageUrls` (string, nhiều URL cách nhau dấu phẩy), `videoUrl`, `specs` (object), `weight`, `isActive` (default true), `descriptionContentId` (uuid, nullable)
- **Response 201:** `{ data: Product }`
- **Lỗi:** 400 (validation, trùng SKU/code), 404 (categoryId không tồn tại)

### `PATCH /api/admin/products/[id]`

- **Mô tả:** Cập nhật sản phẩm (tất cả field tùy chọn; tối đa 5 ảnh trong `imageUrls`).
- **Auth:** Admin.
- **Body (JSON):** Cùng các field như POST, đều optional.
- **Response 200:** `{ data: Product }`
- **Lỗi:** 400 (vd. > 5 ảnh), 404

### `DELETE /api/admin/products/[id]`

- **Mô tả:** Xóa sản phẩm (soft delete hoặc hard tùy implementation).
- **Auth:** Admin.
- **Response 200:** `{ message: "..." }` hoặc tương đương
- **Lỗi:** 404

### `POST /api/admin/products/upload`

- **Mô tả:** Upload ảnh hoặc video lên Cloudinary (dùng cho ảnh sản phẩm / video).
- **Auth:** Admin.
- **Body:** `FormData`, field file (tên field theo implementation). Ảnh: JPEG/PNG/WebP/GIF, max 5MB; video: MP4/WebM/QuickTime, max 100MB. Tối đa 5 ảnh + 1 video trong một request (xem implementation).
- **Response 200:** Trả về `public_id` hoặc URL (format tùy code) để client ghi vào `imageUrls` / `videoUrl`.

### `POST /api/admin/products/upload-description`

- **Mô tả:** Upload nội dung mô tả (markdown/html) lên Cloudinary; dùng `contentId` trả về cho `descriptionContentId` khi tạo/sửa sản phẩm.
- **Auth:** Admin.
- **Body:** FormData với file hoặc content (chi tiết xem route).
- **Response:** Trả về ID/URL để gán vào product description.

---

## 11. API – Admin: Danh mục

### `GET /api/admin/categories`

- **Mô tả:** Lấy tất cả danh mục (kể cả inactive) cho admin.
- **Auth:** Admin.
- **Response 200:** `{ data: Category[] }`

---

## 12. API – Admin: Đơn hàng

### `GET /api/admin/orders`

- **Mô tả:** Danh sách đơn hàng (phân trang, lọc theo status).
- **Auth:** Admin.
- **Query:** `page`, `limit` (1–50), `status`, `paymentStatus`, `deliveryStatus`
- **Response 200:** `{ data: Order[], pagination: { page, limit, total, totalPages } }`

### `GET /api/admin/orders/[id]`

- **Mô tả:** Chi tiết đơn hàng (admin).
- **Auth:** Admin.
- **Response 200:** `{ data: Order }`
- **Lỗi:** 404

### `PATCH /api/admin/orders/[id]`

- **Mô tả:** Cập nhật trạng thái đơn: status, paymentStatus, deliveryStatus, shippingProvider, trackingCode, estimatedDeliveryDate, note.
- **Auth:** Admin.
- **Body (JSON), tất cả tùy chọn:**
  - `status`: `created` | `confirmed` | `shipping` | `cancelled` | `completed`
  - `paymentStatus`: `pending` | `paid` | `refunded` | `cancelled`
  - `deliveryStatus`: `pending` | `picked_up` | `in_transit` | `delivered` | `returned`
  - `shippingProvider`, `trackingCode`, `note`
  - `estimatedDeliveryDate` (ISO datetime string)
- **Response 200:** `{ data: Order }` hoặc message thành công
- **Lỗi:** 400 (validation), 404

---

## 13. API – Admin: Khuyến mãi

### `GET /api/admin/promotions`

- **Mô tả:** Danh sách khuyến mãi (phân trang; có thể lọc active).
- **Auth:** Admin.
- **Query:** `page`, `limit` (1–50), `activeOnly` (true/false)
- **Response 200:** `{ data: Promotion[], pagination: { page, limit, total, totalPages } }`

### `POST /api/admin/promotions`

- **Mô tả:** Tạo khuyến mãi mới.
- **Auth:** Admin.
- **Body (JSON):**
  - `code` (string, 1–50; lưu dạng UPPERCASE)
  - `discountType`: `percentage` | `fixed`
  - `discountValue` (number > 0)
  - Tùy chọn: `maxDiscount`, `minOrderAmount` (default 0), `usageLimit` (number hoặc null = không giới hạn), `startDate`, `endDate` (ISO datetime hoặc null), `isActive` (default true)
- **Response 201:** `{ data: Promotion }`
- **Lỗi:** 400 (validation, trùng code)

### `GET /api/admin/promotions/[id]`

- **Mô tả:** Chi tiết khuyến mãi.
- **Auth:** Admin.
- **Response 200:** `{ data: Promotion }`
- **Lỗi:** 404

### `PATCH /api/admin/promotions/[id]`

- **Mô tả:** Cập nhật khuyến mãi (các field tùy chọn).
- **Auth:** Admin.
- **Body (JSON):** Cùng các field như POST, đều optional.
- **Response 200:** `{ data: Promotion }`
- **Lỗi:** 400, 404

### `DELETE /api/admin/promotions/[id]`

- **Mô tả:** Xóa khuyến mãi.
- **Auth:** Admin.
- **Response 200:** message thành công
- **Lỗi:** 404

---

## 14. API – Admin: Bài viết

### `GET /api/admin/articles`

- **Mô tả:** Danh sách bài viết (kể cả chưa publish); phân trang, search.
- **Auth:** Admin.
- **Query:** `page`, `limit` (1–100), `search`
- **Response 200:** `{ data: Article[], pagination: { page, limit, total, totalPages } }`

### `POST /api/admin/articles`

- **Mô tả:** Tạo bài viết.
- **Auth:** Admin.
- **Body (JSON):**
  - `title` (string, 1–255)
  - `excerpt` (string, bắt buộc)
  - Tùy chọn: `imageUrl` (string, max 255), `isPublished` (default true), `contentId` (uuid, cho nội dung markdown đã upload)
- **Response 201:** `{ data: Article }`
- **Lỗi:** 400 (validation)

### `GET /api/admin/articles/[id]`

- **Mô tả:** Chi tiết bài viết (admin xem được cả bài chưa publish).
- **Auth:** Admin.
- **Response 200:** `{ data: Article }`
- **Lỗi:** 404

### `PUT /api/admin/articles/[id]`

- **Mô tả:** Cập nhật bài viết (full replace hoặc partial tùy implementation).
- **Auth:** Admin.
- **Body (JSON):** `title`, `excerpt`, `imageUrl`, `isPublished`, `contentId` (optional)
- **Response 200:** `{ data: Article }`
- **Lỗi:** 400, 404

### `DELETE /api/admin/articles/[id]`

- **Mô tả:** Xóa bài viết.
- **Auth:** Admin.
- **Response 200:** message thành công
- **Lỗi:** 404

### `POST /api/admin/articles/upload-image`

- **Mô tả:** Upload ảnh cho bài viết (thumbnail hoặc ảnh trong nội dung); trả về URL/public_id.
- **Auth:** Admin.
- **Body:** FormData với file ảnh.
- **Response:** URL hoặc public_id để gán vào `imageUrl` / content.

### `POST /api/admin/articles/upload-content`

- **Mô tả:** Upload nội dung (markdown/html) cho bài viết; trả về content ID để gán vào `contentId`.
- **Auth:** Admin.
- **Body:** FormData hoặc raw content (xem route).
- **Response:** `contentId` hoặc tương đương.

---

## 15. Gọi API từ client

Ví dụ dùng helper `fetchApi` (từ `@/lib/api.ts`):

```typescript
import { fetchApi } from "@/lib/api";

// GET với query
const res = await fetchApi<{ data: Product[]; pagination: Pagination }>(
  "/api/products?page=1&limit=12&categoryId=..."
);

// POST với body (cookie token tự gửi kèm nếu same-origin)
await fetchApi("/api/carts", {
  method: "POST",
  data: { productId: "...", quantity: 1, note: null },
});

// PATCH
await fetchApi(`/api/carts/items/${itemId}`, {
  method: "PATCH",
  data: { quantity: 2 },
});
```

Khi gọi từ trang Next.js cùng domain, cookie `token` được gửi tự động; không cần gửi Authorization header trừ khi có cấu hình khác.
