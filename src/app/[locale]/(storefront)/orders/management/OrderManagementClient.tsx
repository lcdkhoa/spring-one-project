"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Package,
  Eye,
  ChevronLeft,
  ChevronRight,
  Filter,
  Loader2,
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
  CircleDot,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loading } from "@/components/ui/loading";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { fetchApi } from "@/lib/api";
import { formatPrice } from "@/lib/format";

interface OrderUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface OrderItem {
  id: string;
  productName: string;
  quantity: number;
  price: string;
}

interface PaymentMethodData {
  id: string;
  code: string;
  name: string;
}

interface StatusLog {
  id: string;
  status: string;
  note: string | null;
  changedAt: string;
  changedByUser: { username: string } | null;
}

interface OrderData {
  id: string;
  userId: string;
  shippingName: string;
  phone: string;
  address: string;
  shippingProvider: string | null;
  trackingCode: string | null;
  estimatedDeliveryDate: string | null;
  shippingFee: string;
  totalAmount: string;
  totalDiscount: string;
  totalPaid: string;
  status: string;
  paymentStatus: string;
  deliveryStatus: string;
  note: string | null;
  createdAt: string;
  user: OrderUser;
  paymentMethod: PaymentMethodData;
  items: OrderItem[];
  statusLogs?: StatusLog[];
  promotion?: { id: string; code: string } | null;
}

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const ORDER_STATUSES = ["created", "confirmed", "shipping", "cancelled", "completed"] as const;
const PAYMENT_STATUSES = ["pending", "paid", "refunded", "cancelled"] as const;
const DELIVERY_STATUSES = ["pending", "picked_up", "in_transit", "delivered", "returned"] as const;

const STATUS_CONFIG: Record<string, { icon: typeof Clock; color: string; bg: string }> = {
  created: { icon: CircleDot, color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  confirmed: { icon: CheckCircle2, color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
  shipping: { icon: Truck, color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
  completed: { icon: CheckCircle2, color: "text-green-700", bg: "bg-green-50 border-green-200" },
  cancelled: { icon: XCircle, color: "text-red-700", bg: "bg-red-50 border-red-200" },
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  paid: "bg-green-50 text-green-700 border-green-200",
  refunded: "bg-purple-50 text-purple-700 border-purple-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

const DELIVERY_STATUS_COLORS: Record<string, string> = {
  pending: "bg-gray-50 text-gray-700 border-gray-200",
  picked_up: "bg-blue-50 text-blue-700 border-blue-200",
  in_transit: "bg-amber-50 text-amber-700 border-amber-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
  returned: "bg-red-50 text-red-700 border-red-200",
};

export function OrderManagementClient() {
  const t = useTranslations("OrderManagement");
  const ot = useTranslations("Orders");

  const [orders, setOrders] = useState<OrderData[]>([]);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Filters
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterPayment, setFilterPayment] = useState<string>("");
  const [filterDelivery, setFilterDelivery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);

  // Detail dialog
  const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [editPaymentStatus, setEditPaymentStatus] = useState("");
  const [editDeliveryStatus, setEditDeliveryStatus] = useState("");
  const [editTrackingCode, setEditTrackingCode] = useState("");
  const [editShippingProvider, setEditShippingProvider] = useState("");
  const [editNote, setEditNote] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      params.set("page", String(currentPage));
      params.set("limit", "20");
      if (filterStatus) params.set("status", filterStatus);
      if (filterPayment) params.set("paymentStatus", filterPayment);
      if (filterDelivery) params.set("deliveryStatus", filterDelivery);

      const res = await fetchApi<{
        data: OrderData[];
        pagination: PaginationData;
      }>(`/api/admin/orders?${params.toString()}`);

      setOrders(res.data);
      setPagination(res.pagination);
    } catch {
      toast.error(t("toast.loadError"));
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, filterStatus, filterPayment, filterDelivery, t]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleViewDetail = async (order: OrderData) => {
    try {
      const res = await fetchApi<{ data: OrderData }>(
        `/api/admin/orders/${order.id}`
      );
      const detail = res.data;
      setSelectedOrder(detail);
      setEditStatus(detail.status);
      setEditPaymentStatus(detail.paymentStatus);
      setEditDeliveryStatus(detail.deliveryStatus);
      setEditTrackingCode(detail.trackingCode || "");
      setEditShippingProvider(detail.shippingProvider || "");
      setEditNote("");
      setDetailOpen(true);
    } catch {
      toast.error(t("toast.loadError"));
    }
  };

  const handleSave = async () => {
    if (!selectedOrder) return;

    const updates: Record<string, string | undefined> = {};
    if (editStatus !== selectedOrder.status) updates.status = editStatus;
    if (editPaymentStatus !== selectedOrder.paymentStatus)
      updates.paymentStatus = editPaymentStatus;
    if (editDeliveryStatus !== selectedOrder.deliveryStatus)
      updates.deliveryStatus = editDeliveryStatus;
    if (editTrackingCode !== (selectedOrder.trackingCode || ""))
      updates.trackingCode = editTrackingCode || undefined;
    if (editShippingProvider !== (selectedOrder.shippingProvider || ""))
      updates.shippingProvider = editShippingProvider || undefined;
    if (editNote) updates.note = editNote;

    if (Object.keys(updates).length === 0) {
      setDetailOpen(false);
      return;
    }

    try {
      setIsSaving(true);
      await fetchApi(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        data: updates,
      });
      toast.success(t("toast.updateSuccess"));
      setDetailOpen(false);
      loadOrders();
    } catch {
      toast.error(t("toast.updateError"));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading && orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen flex justify-center items-center">
        <Loading size="lg" showText />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 italic">
            {t("title")}
          </h1>
          {pagination && (
            <p className="text-sm text-muted-foreground mt-1">
              {t("stats", { orders: pagination.total })}
            </p>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="h-4 w-4 text-[#186BA3]" />
          <span className="text-sm font-semibold text-gray-700">
            {t("filterByStatus")}
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          {/* Status filter */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              {t("tableHeaders.status")}
            </label>
            <select
              className="block w-full min-w-[140px] rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">{t("allStatuses")}</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ot(`orderStatus.${s}`)}
                </option>
              ))}
            </select>
          </div>

          {/* Payment filter */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              {t("tableHeaders.payment")}
            </label>
            <select
              className="block w-full min-w-[140px] rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
              value={filterPayment}
              onChange={(e) => {
                setFilterPayment(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">{t("allStatuses")}</option>
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ot(`paymentStatuses.${s}`)}
                </option>
              ))}
            </select>
          </div>

          {/* Delivery filter */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500">
              {t("tableHeaders.delivery")}
            </label>
            <select
              className="block w-full min-w-[140px] rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
              value={filterDelivery}
              onChange={(e) => {
                setFilterDelivery(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">{t("allStatuses")}</option>
              {DELIVERY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ot(`deliveryStatuses.${s}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#186BA3]/5 border-b border-[#186BA3]/10">
                <th className="text-left px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.orderId")}
                </th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.customer")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.items")}
                </th>
                <th className="text-right px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.total")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.status")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.payment")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.delivery")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.date")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => {
                const statusCfg =
                  STATUS_CONFIG[order.status] || STATUS_CONFIG.created;

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="text-sm font-mono text-gray-700">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {order.user.firstName} {order.user.lastName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.user.email}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-sm text-gray-700">
                        {order.items.length}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm font-semibold text-gray-900">
                        {formatPrice(order.totalPaid)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge
                        variant="outline"
                        className={`${statusCfg.bg} ${statusCfg.color} border text-xs`}
                      >
                        {ot(`orderStatus.${order.status}`)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge
                        variant="outline"
                        className={`${PAYMENT_STATUS_COLORS[order.paymentStatus]} border text-xs`}
                      >
                        {ot(`paymentStatuses.${order.paymentStatus}`)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge
                        variant="outline"
                        className={`${DELIVERY_STATUS_COLORS[order.deliveryStatus]} border text-xs`}
                      >
                        {ot(`deliveryStatuses.${order.deliveryStatus}`)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-[#186BA3] hover:bg-[#186BA3]/10"
                        onClick={() => handleViewDetail(order)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-12 text-center text-sm text-gray-500"
                  >
                    {t("noOrders")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 px-4 py-4 border-t border-gray-100">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-gray-600">
              {currentPage} / {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= pagination.totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Detail / Edit Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-[#186BA3]" />
              {ot("orderDetail")} #{selectedOrder?.id.slice(0, 8).toUpperCase()}
            </DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6 mt-4">
              {/* Customer & Shipping */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 mb-1">{ot("recipient")}</p>
                  <p className="font-medium">{selectedOrder.shippingName}</p>
                </div>
                <div>
                  <p className="text-gray-500 mb-1">{ot("phone")}</p>
                  <p className="font-medium">{selectedOrder.phone}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-500 mb-1">{ot("address")}</p>
                  <p className="font-medium">{selectedOrder.address}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">
                  {ot("items")} ({selectedOrder.items.length})
                </p>
                <div className="space-y-2">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between text-sm bg-gray-50 rounded-lg px-3 py-2"
                    >
                      <span className="text-gray-700">
                        {item.productName}{" "}
                        <span className="text-gray-400">x{item.quantity}</span>
                      </span>
                      <span className="font-medium">
                        {formatPrice(Number(item.price) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-3 pt-3 border-t border-gray-100 text-sm font-semibold">
                  <span>{ot("total")}</span>
                  <span className="text-[#186BA3]">
                    {formatPrice(selectedOrder.totalPaid)}
                  </span>
                </div>
              </div>

              {/* Status Updates */}
              <div className="space-y-4">
                <p className="text-sm font-semibold text-gray-700">
                  {t("updateStatus")}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Order Status */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">
                      {t("tableHeaders.status")}
                    </label>
                    <select
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {ot(`orderStatus.${s}`)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Payment Status */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">
                      {t("tableHeaders.payment")}
                    </label>
                    <select
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
                      value={editPaymentStatus}
                      onChange={(e) => setEditPaymentStatus(e.target.value)}
                    >
                      {PAYMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {ot(`paymentStatuses.${s}`)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Delivery Status */}
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">
                      {t("tableHeaders.delivery")}
                    </label>
                    <select
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
                      value={editDeliveryStatus}
                      onChange={(e) => setEditDeliveryStatus(e.target.value)}
                    >
                      {DELIVERY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {ot(`deliveryStatuses.${s}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tracking Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">
                      {ot("shippingProvider")}
                    </label>
                    <input
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
                      value={editShippingProvider}
                      onChange={(e) => setEditShippingProvider(e.target.value)}
                      placeholder="VD: GHN, GHTK, Viettel Post"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500">
                      {ot("trackingCode")}
                    </label>
                    <input
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
                      value={editTrackingCode}
                      onChange={(e) => setEditTrackingCode(e.target.value)}
                      placeholder="VD: GHN12345678"
                    />
                  </div>
                </div>

                {/* Note */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500">
                    {ot("note")}
                  </label>
                  <textarea
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
                    rows={2}
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Ghi chú cập nhật (nếu có)"
                  />
                </div>
              </div>

              {/* Status Logs */}
              {selectedOrder.statusLogs && selectedOrder.statusLogs.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    {ot("statusTimeline")}
                  </p>
                  <div className="space-y-2">
                    {selectedOrder.statusLogs.map((log) => {
                      const logCfg = STATUS_CONFIG[log.status] || STATUS_CONFIG.created;
                      return (
                        <div
                          key={log.id}
                          className="flex items-center gap-2 text-sm"
                        >
                          <Badge
                            variant="outline"
                            className={`${logCfg.bg} ${logCfg.color} border text-xs shrink-0`}
                          >
                            {ot(`orderStatus.${log.status}`)}
                          </Badge>
                          <span className="text-gray-400 text-xs shrink-0">
                            {new Date(log.changedAt).toLocaleDateString("vi-VN", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          {log.changedByUser && (
                            <span className="text-xs text-gray-500">
                              ({log.changedByUser.username})
                            </span>
                          )}
                          {log.note && (
                            <span className="text-xs text-gray-500 truncate">
                              - {log.note}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <Button variant="outline" onClick={() => setDetailOpen(false)}>
                  <X className="h-4 w-4 mr-1" />
                  {t("cancel")}
                </Button>
                <Button
                  className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white"
                  onClick={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-1" />
                  )}
                  {t("save")}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
