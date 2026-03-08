# Hướng dẫn sử dụng Frontend (FE Usage Guide)

Tài liệu mô tả chức năng của từng trang giao diện trong dự án SpringOne (SMLABVN), giúp người dùng hiểu rõ cách sử dụng website.

---

## 1. Layout chung & Điều hướng

### Header (Thanh điều hướng)

- **Logo:** Click vào logo để về trang chủ (`/`).
- **Thanh tìm kiếm:** Hiển thị trên tablet/desktop; trên mobile là icon Search (chưa kết nối chức năng tìm kiếm).
- **Chuyển ngôn ngữ:** LanguageSwitcher — chuyển giữa tiếng Việt (vi) và tiếng Anh (en).
- **Giỏ hàng:** Icon giỏ hàng kèm số lượng; click mở trang giỏ hàng (`/cart`).
- **Tài khoản:** UserNav — nếu chưa đăng nhập: link Đăng nhập / Đăng ký; nếu đã đăng nhập: dropdown với Profile, Đơn hàng, Đăng xuất (admin có thêm link quản lý).

### Navigation links (Desktop)

- **Trang chủ** (`/`)
- **Sản phẩm** (`/products`)
- **Bài viết** (`/articles`)
- **Liên hệ** (`/contact`)

### Footer

- Thông tin liên hệ, địa chỉ, số điện thoại, email, mạng xã hội.

---

## 2. Trang công khai (Không cần đăng nhập)

### `/` — Trang chủ

**Chức năng:**

- **Hero:** Banner carousel, slogan, nút "Shop Now" dẫn tới `/products`.
- **Mua theo danh mục:** Carousel danh mục sản phẩm; click vào danh mục → chuyển tới `/products?category=[id]`.
- **Sản phẩm nổi bật:** Grid 4 sản phẩm ngẫu nhiên; mỗi card có:
  - Ảnh, tên, giá, % giảm (nếu có), rating, badge "Mới" (sản phẩm < 7 ngày).
  - Nút "Thêm vào giỏ" → mở drawer chọn số lượng.
  - Click vào card → trang chi tiết sản phẩm.
- **Xem tất cả:** Nút dẫn tới `/products`.

---

### `/products` — Danh sách sản phẩm

**Chức năng:**

- **Lọc theo danh mục:** Sidebar (desktop) hoặc chip ngang (mobile); chọn "Tất cả" hoặc từng danh mục.
- **Phân trang:** Chuyển trang khi có nhiều sản phẩm (12 sản phẩm/trang).
- **Breadcrumbs:** Trang chủ > Sản phẩm [> Tên danh mục].
- **Grid sản phẩm:** Mỗi card giống trang chủ; click xem chi tiết hoặc thêm giỏ.
- **Trạng thái trống:** Thông báo khi không có sản phẩm.

**Query:** `?page=1`, `?category=[id]`, `?search=[keyword]` (nếu có).

---

### `/products/[id]` — Chi tiết sản phẩm

**Chức năng:**

- **Gallery ảnh:** Xem ảnh sản phẩm (nhiều ảnh nếu có).
- **Thông tin:** Tên, rating, số đánh giá, giá, SKU, thương hiệu, tình trạng (Còn hàng / Hết hàng).
- **Thêm vào giỏ:** Chọn số lượng, ghi chú (tùy chọn), thêm vào giỏ.
- **Mô tả sản phẩm:** Nội dung markdown/HTML (tải từ Cloudinary nếu có).
- **Breadcrumbs:** Trang chủ > Sản phẩm > [Danh mục] > Tên sản phẩm.

---

### `/articles` — Danh sách bài viết

**Chức năng:**

- **Grid bài viết:** Card với ảnh thumbnail, tiêu đề, excerpt, nút "Đọc thêm".
- **Tìm kiếm:** Ô search (query `?search=...`).
- **Phân trang:** 12 bài/trang.
- **Breadcrumbs:** Trang chủ > Bài viết.
- **Trạng thái trống:** Thông báo khi không có bài viết.

---

### `/articles/[id]` — Chi tiết bài viết

**Chức năng:**

- **Ảnh hero:** Ảnh đại diện (nếu có).
- **Tiêu đề, ngày đăng, excerpt.**
- **Nội dung:** Markdown/HTML render từ Cloudinary.
- **Nút quay lại:** Về danh sách bài viết.
- **Breadcrumbs:** Trang chủ > Bài viết > Tiêu đề bài.

---

### `/contact` — Liên hệ

**Chức năng:**

- **Thông tin liên hệ:** Địa chỉ (link Google Maps), số điện thoại (link gọi), email (link mailto).
- **Breadcrumbs:** Trang chủ > Liên hệ.

---

## 3. Xác thực (Auth)

### `/login` — Đăng nhập

**Chức năng:**

- Form: **Username hoặc Email**, **Mật khẩu**.
- Nút "Đăng nhập" → gọi API, set cookie, cập nhật session → redirect về trang chủ.
- Link "Chưa có tài khoản? Đăng ký" → `/register`.

**Lưu ý:** Rate limit 5 lần/phút/IP.

---

### `/register` — Đăng ký

**Chức năng:**

- Form: **Họ tên**, **Username**, **Email**, **Mật khẩu**.
- Nút "Đăng ký" → tạo tài khoản → redirect về `/login`.
- Link "Đã có tài khoản? Đăng nhập" → `/login`.

**Lưu ý:** Username 3–50 ký tự, chỉ chữ/số/`_`; mật khẩu tối thiểu 6 ký tự.

---

## 4. Trang khách hàng (Cần đăng nhập, không phải admin)

Các trang này yêu cầu đăng nhập với role **customer**. Admin bị redirect về trang chủ nếu truy cập.

### `/cart` — Giỏ hàng

**Chức năng:**

- **Danh sách sản phẩm:** Ảnh, tên, đơn giá, số lượng, tổng tiền từng dòng.
- **Chọn sản phẩm:** Checkbox từng dòng hoặc "Chọn tất cả"; chỉ các dòng được chọn mới tính vào tổng và đặt hàng.
- **Điều chỉnh số lượng:** Nút +/- (tối thiểu 1).
- **Ghi chú:** Ô textarea cho từng dòng (tùy chọn).
- **Xóa dòng:** Nút thùng rác.
- **Tổng tiền:** Hiển thị tổng của các dòng đã chọn.
- **Đặt hàng:** Nút "Đặt hàng" → chuyển tới `/checkout?items=[id1,id2,...]` với các cart item đã chọn.
- **Giỏ trống:** Thông báo + nút "Tiếp tục mua sắm" → `/products`.

---

### `/checkout` — Thanh toán / Đặt hàng

**Chức năng:**

- **Địa chỉ giao hàng:**
  - Chọn từ danh sách địa chỉ đã lưu (profile).
  - Hoặc thêm địa chỉ mới (form: tên người nhận, SĐT, địa chỉ, quận/huyện, tỉnh/thành, đặt mặc định).
- **Phương thức thanh toán:** Chọn từ danh sách (tiền mặt, thẻ, chuyển khoản, v.v.).
- **Mã khuyến mãi:** Nhập mã → nút "Áp dụng" → kiểm tra và hiển thị số tiền giảm (nếu hợp lệ).
- **Ghi chú đơn hàng:** Ô text (tùy chọn).
- **Tóm tắt đơn:** Danh sách sản phẩm đã chọn từ giỏ, tổng tiền, giảm giá, tổng thanh toán.
- **Đặt hàng:** Nút "Đặt hàng" → tạo đơn, trừ tồn kho, xóa item khỏi giỏ, ghi promotion usage → redirect `/orders/[id]` hoặc `/orders`.
- **Quay lại giỏ:** Link về `/cart`.

**Lưu ý:** Chỉ đặt được các sản phẩm đã chọn từ giỏ (truyền qua `?items=...`).

---

### `/orders` — Danh sách đơn hàng của tôi

**Chức năng:**

- **Danh sách đơn:** Card mỗi đơn: mã đơn, ngày đặt, trạng thái (created, confirmed, shipping, completed, cancelled), tổng tiền, phương thức thanh toán.
- **Xem chi tiết:** Nút "Xem" → `/orders/[id]`.
- **Trạng thái trống:** Thông báo khi chưa có đơn.
- **Loading:** Spinner khi đang tải.

---

### `/orders/[id]` — Chi tiết đơn hàng

**Chức năng:**

- **Thông tin giao hàng:** Tên, SĐT, địa chỉ.
- **Phương thức thanh toán.**
- **Trạng thái:** Đơn hàng, thanh toán, giao hàng (badge màu theo trạng thái).
- **Mã vận đơn, ngày giao dự kiến** (nếu admin đã cập nhật).
- **Danh sách sản phẩm:** Ảnh, tên, số lượng, đơn giá, tổng.
- **Tổng tiền, giảm giá, tổng thanh toán.**
- **Lịch sử trạng thái:** Các thay đổi trạng thái (nếu có).
- **Quay lại:** Link về `/orders`.

---

### `/profile` — Hồ sơ cá nhân

**Chức năng:**

- **Thông tin cá nhân:**
  - Avatar (upload ảnh mới, JPEG/PNG/WebP/GIF, max 5MB).
  - Username, email (chỉ xem).
  - Họ, tên, giới tính, SĐT — có thể sửa và lưu.
- **Đổi mật khẩu:**
  - Mật khẩu hiện tại, mật khẩu mới, xác nhận mật khẩu mới.
  - Nút "Đổi mật khẩu" → gọi API.
- **Địa chỉ giao hàng:**
  - Danh sách địa chỉ đã lưu.
  - Thêm địa chỉ mới (form: tên người nhận, SĐT, địa chỉ, quận, tỉnh, đặt mặc định).
  - Sửa / Xóa từng địa chỉ (dialog).
- **Đơn hàng:** Link nhanh tới `/orders`.

---

## 5. Trang Admin (Chỉ role admin)

Các trang này yêu cầu đăng nhập với role **admin**. User thường bị redirect về trang chủ.

### `/products/management` — Quản lý sản phẩm

**Chức năng:**

- **Danh sách sản phẩm:** Bảng/card với SKU, tên, giá, tồn kho, danh mục, trạng thái (active/inactive).
- **Tìm kiếm, lọc theo danh mục.**
- **Phân trang.**
- **Thêm sản phẩm:** Dialog form — SKU, code, tên, thương hiệu, giá, tồn kho, danh mục, ảnh (upload Cloudinary, tối đa 5), video, mô tả (upload markdown), thông số (JSON), trọng lượng, active.
- **Sửa sản phẩm:** Dialog tương tự, cập nhật từng field.
- **Xóa sản phẩm:** Xác nhận rồi xóa.
- **Upload ảnh/video:** Gửi file lên Cloudinary, nhận public_id/URL để gán vào sản phẩm.

---

### `/orders/management` — Quản lý đơn hàng

**Chức năng:**

- **Danh sách đơn:** Bảng với mã đơn, khách hàng, ngày đặt, trạng thái đơn/thanh toán/giao hàng, tổng tiền.
- **Lọc:** Theo status, paymentStatus, deliveryStatus.
- **Phân trang.**
- **Xem chi tiết:** Dialog hoặc trang chi tiết — thông tin giao hàng, sản phẩm, trạng thái, lịch sử.
- **Cập nhật trạng thái:**
  - Trạng thái đơn: created, confirmed, shipping, cancelled, completed.
  - Trạng thái thanh toán: pending, paid, refunded, cancelled.
  - Trạng thái giao hàng: pending, picked_up, in_transit, delivered, returned.
  - Mã vận đơn, đơn vị vận chuyển, ngày giao dự kiến, ghi chú.

---

### `/promotions/management` — Quản lý khuyến mãi

**Chức năng:**

- **Danh sách mã:** Bảng với code, loại giảm (%, cố định), giá trị, min order, usage limit/count, ngày bắt đầu/kết thúc, active.
- **Lọc:** Chỉ hiển thị mã active (tùy chọn).
- **Phân trang.**
- **Thêm khuyến mãi:** Dialog — code, discountType (percentage/fixed), discountValue, maxDiscount, minOrderAmount, usageLimit, startDate, endDate, isActive.
- **Sửa khuyến mãi:** Dialog cập nhật từng field.
- **Xóa khuyến mãi.**
- **Badge trạng thái:** Active, Inactive, Expired, Upcoming.

---

### `/articles/management` — Quản lý bài viết

**Chức năng:**

- **Danh sách bài:** Bảng với tiêu đề, excerpt, ảnh, published, ngày tạo.
- **Tìm kiếm, phân trang.**
- **Thêm bài viết:** Dialog — title, excerpt, imageUrl (upload), isPublished, contentId (upload markdown lên Cloudinary).
- **Sửa bài viết:** Dialog cập nhật từng field.
- **Xóa bài viết.**
- **Upload ảnh / nội dung:** Gửi lên Cloudinary, nhận URL/ID để gán vào bài.

---

## 6. Bảo vệ route & Redirect

| Trang | Chưa đăng nhập | Đã đăng nhập (customer) | Đã đăng nhập (admin) |
|-------|----------------|-------------------------|----------------------|
| `/cart`, `/checkout`, `/orders`, `/orders/[id]` | → `/login` | Truy cập bình thường | → `/` |
| `/profile` | → `/login` | Truy cập bình thường | Có thể truy cập (tùy logic) |
| `/products/management`, `/orders/management`, `/promotions/management`, `/articles/management` | → `/login` | → `/` | Truy cập bình thường |

---

## 7. Đa ngôn ngữ (i18n)

- **Locales:** Tiếng Việt (vi, mặc định), Tiếng Anh (en).
- **URL:** Có thể có prefix `/vi/` hoặc `/en/` tùy cấu hình `localePrefix`.
- **Chuyển ngôn ngữ:** Dùng LanguageSwitcher trên Header; nội dung và link giữ locale hiện tại.

---

## 8. Ghi chú kỹ thuật

- **Giỏ hàng:** Dùng Zustand (`useCartStore`); gọi API `/api/carts` khi đăng nhập.
- **Session:** Zustand (`useAuthStore`) + cookie `token`; persist user vào localStorage.
- **Link:** Dùng `Link` từ `@/i18n/routing` để giữ locale.
- **Toast:** Thông báo lỗi/thành công qua Sonner (`toast.success`, `toast.error`).
