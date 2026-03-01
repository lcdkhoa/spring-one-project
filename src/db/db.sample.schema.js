// ─── ROLES ───────────────────────────────────────────────────────────────────
export const roles = {
  id: "uuid",
  code: "enum", // user / supervisor / admin
  name: "varchar(50)",
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── USERS ───────────────────────────────────────────────────────────────────
export const users = {
  id: "uuid",
  username: "varchar(255)",
  password: "varchar(255)",
  firstName: "varchar(50)",
  lastName: "varchar(50)",
  gender: "enum", // M / F / O
  phone: "varchar(20)",
  avatarUrl: "varchar(255)",
  email: "varchar(255)",
  isActive: "boolean",
  roleId: "uuid",
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── USER ADDRESSES ──────────────────────────────────────────────────────────
// Tách địa chỉ thành bảng riêng để hỗ trợ nhiều địa chỉ giao hàng per user
export const userAddresses = {
  id: "uuid",
  userId: "uuid",
  recipientName: "varchar(100)",
  phone: "varchar(20)",
  addressLine: "text",
  district: "varchar(100)",
  province: "varchar(100)",
  isDefault: "boolean",
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── CATEGORIES ──────────────────────────────────────────────────────────────
export const categories = {
  id: "uuid",
  code: "varchar(50)",
  name: "varchar(50)",
  isActive: "boolean",
  createdAt: "timestamp",
  updatedAt: "timestamp",
  createdBy: "uuid",
  updatedBy: "uuid",
};

// ─── PRODUCT DESCRIPTIONS ────────────────────────────────────────────────────
// Tách nội dung markdown dài thành bảng riêng (products.descriptionId reference vào đây)
export const productDescriptions = {
  id: "uuid",
  contentId: "uuid", // file markdown sẽ được lưu trong storage
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── PRODUCTS ────────────────────────────────────────────────────────────────
export const products = {
  id: "uuid",
  sku: "varchar(100)", // mã SKU để quản lý kho
  code: "varchar(50)",
  name: "varchar(100)", // tăng độ dài cho tên linh kiện
  brand: "varchar(100)", // thương hiệu (Intel, AMD, Samsung...)
  price: "numeric(12,2)", // numeric để tránh lỗi làm tròn tiền tệ
  imageUrls: "string", // lưu dạng "id1,id2,id3"
  stock: "integer", // số lượng tồn kho — BẮT BUỘC cho shop
  specs: "jsonb", // thông số kỹ thuật (voltage, wattage, pin type...)
  weight: "numeric(8,3)", // cân nặng (kg), dùng tính phí ship
  isActive: "boolean",
  rating: "numeric(3,2)", // numeric(3,2), e.g. 4.75
  ratingCount: "integer",
  descriptionId: "uuid",
  categoryId: "uuid",
  createdAt: "timestamp",
  updatedAt: "timestamp",
  createdBy: "uuid",
  updatedBy: "uuid",
};

// ─── REVIEWS ─────────────────────────────────────────────────────────────────
// Bảng đánh giá cụ thể, thay vì chỉ lưu rating aggregate trên products
export const reviews = {
  id: "uuid",
  productId: "uuid",
  userId: "uuid",
  orderId: "uuid", // đảm bảo chỉ user đã mua mới được review
  rating: "numeric(3,2)", // 1.00 → 5.00
  comment: "text",
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── PROMOTIONS ──────────────────────────────────────────────────────────────
export const promotions = {
  id: "uuid",
  code: "varchar(50)",
  discountType: "enum", // percentage / fixed
  discountValue: "numeric(12,2)", // numeric; % hoặc số tiền giảm
  maxDiscount: "numeric(12,2)", // giới hạn số tiền giảm tối đa (áp dụng cho loại %)
  minOrderAmount: "numeric(12,2)", // đơn hàng tối thiểu để áp dụng mã
  usageLimit: "integer", // tổng số lần có thể dùng (null = không giới hạn)
  usageCount: "integer", // đã dùng bao nhiêu lần
  startDate: "timestamp",
  endDate: "timestamp",
  isActive: "boolean",
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── PROMOTION USAGES ────────────────────────────────────────────────────────
// Tracking ai dùng mã nào, ngăn dùng trùng
export const promotionUsages = {
  id: "uuid",
  promotionId: "uuid",
  userId: "uuid",
  orderId: "uuid",
  usedAt: "timestamp",
};

// ─── PAYMENT METHODS ─────────────────────────────────────────────────────────
export const paymentMethods = {
  id: "uuid",
  code: "enum", // cash / credit_card / debit_card / online_payment
  name: "varchar(50)",
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── CART ────────────────────────────────────────────────────────────────────
export const cart = {
  id: "uuid",
  userId: "uuid",
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── CART ITEMS ──────────────────────────────────────────────────────────────
export const cartItems = {
  id: "uuid",
  cartId: "uuid",
  productId: "uuid",
  quantity: "integer",
  price: "numeric(12,2)",
  note: "text",
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── ORDERS ──────────────────────────────────────────────────────────────────
export const orders = {
  id: "uuid",
  userId: "uuid",
  paymentMethodId: "uuid",
  promotionId: "uuid", // nullable
  // Thông tin giao hàng (snapshot tại thời điểm đặt)
  shippingName: "varchar(100)", // tên người nhận
  phone: "varchar(20)",
  address: "text",
  // Thông tin vận chuyển
  shippingProvider: "varchar(50)", // GHN, GHTK, Viettel Post...
  trackingCode: "varchar(100)", // mã vận đơn
  estimatedDeliveryDate: "timestamp",
  deliveryDate: "timestamp",
  // Tài chính
  shippingFee: "numeric(12,2)",
  totalAmount: "numeric(12,2)",
  totalDiscount: "numeric(12,2)",
  totalPaid: "numeric(12,2)",
  // Trạng thái
  status: "enum", // created / confirmed / shipping / cancelled / completed
  paymentStatus: "enum", // pending / paid / refunded / cancelled
  paymentDate: "timestamp",
  deliveryStatus: "enum", // pending / picked_up / in_transit / delivered / returned
  note: "text",
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── ORDER STATUS LOGS ───────────────────────────────────────────────────────
// Lịch sử thay đổi trạng thái đơn hàng
export const orderStatusLogs = {
  id: "uuid",
  orderId: "uuid",
  status: "enum", // giá trị status mới
  note: "text",
  changedBy: "uuid", // userId người thực hiện thay đổi
  changedAt: "timestamp",
};

// ─── ORDER ITEMS ─────────────────────────────────────────────────────────────
export const orderItems = {
  id: "uuid",
  orderId: "uuid",
  productId: "uuid",
  // Snapshot thông tin sản phẩm tại thời điểm đặt hàng
  productName: "varchar(100)", // tên tại thời điểm đặt
  productCode: "varchar(50)", // mã tại thời điểm đặt
  quantity: "integer",
  price: "numeric(12,2)", // giá tại thời điểm đặt
  discount: "numeric(12,2)", // giảm giá riêng của item (nếu có)
  createdAt: "timestamp",
  updatedAt: "timestamp",
};

// ─── INVENTORY LOGS ──────────────────────────────────────────────────────────
// Lịch sử xuất/nhập kho
export const inventoryLogs = {
  id: "uuid",
  productId: "uuid",
  changeType: "enum", // import / export / adjustment / return
  quantity: "integer", // dương = nhập, âm = xuất
  stockBefore: "integer",
  stockAfter: "integer",
  referenceId: "uuid", // orderId hoặc import receipt id
  note: "text",
  createdBy: "uuid",
  createdAt: "timestamp",
};
