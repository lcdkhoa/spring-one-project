"use client";

import { useEffect, useState, useCallback, use } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  Package,
  MapPin,
  CreditCard,
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
  CircleDot,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loading } from "@/components/ui/loading";
import { useAuthStore } from "@/store/useAuthStore";
import { Link } from "@/i18n/routing";
import { fetchApi } from "@/lib/api";
import { formatPrice, getImageUrl } from "@/lib/format";

interface OrderProduct {
  id: string;
  name: string;
  imageUrls: string | null;
}

interface OrderItem {
  id: string;
  productName: string;
  productCode: string;
  quantity: number;
  price: string;
  discount: string;
  product: OrderProduct | null;
}

interface StatusLog {
  id: string;
  status: string;
  note: string | null;
  changedAt: string;
  changedByUser: { username: string } | null;
}

interface OrderDetail {
  id: string;
  userId: string;
  shippingName: string;
  phone: string;
  address: string;
  shippingProvider: string | null;
  trackingCode: string | null;
  estimatedDeliveryDate: string | null;
  deliveryDate: string | null;
  shippingFee: string;
  totalAmount: string;
  totalDiscount: string;
  totalPaid: string;
  status: string;
  paymentStatus: string;
  deliveryStatus: string;
  note: string | null;
  createdAt: string;
  paymentMethod: { id: string; name: string; code: string };
  promotion: { id: string; code: string; discountType: string; discountValue: string } | null;
  items: OrderItem[];
  statusLogs: StatusLog[];
}

const STATUS_CONFIG: Record<
  string,
  { icon: typeof Clock; color: string; bg: string }
> = {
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

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations("Orders");
  const { isAuthenticated, user } = useAuthStore();
  const isAdmin = user?.roleCode === "admin";
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadOrder = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetchApi<{ data: OrderDetail }>(`/api/orders/${id}`);
      setOrder(res.data);
    } catch {
      toast.error(t("loadError"));
    } finally {
      setIsLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    if (isAuthenticated) {
      loadOrder();
    }
  }, [isAuthenticated, loadOrder]);

  if (!isAuthenticated || isAdmin) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen flex justify-center items-center">
        <Loading size="lg" showText />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen">
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm">
          <Package className="h-16 w-16 text-gray-300 mb-4" />
          <p className="text-gray-500 mb-6">{t("loadError")}</p>
          <Link href="/orders">
            <Button className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold">
              {t("backToOrders")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.created;
  const StatusIcon = statusCfg.icon;

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link href="/orders">
          <Button variant="ghost" size="icon" className="shrink-0">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 italic">
            {t("orderDetail")}
          </h1>
          <p className="text-sm text-gray-500 font-mono mt-1">
            #{order.id.slice(0, 8).toUpperCase()} ·{" "}
            {new Date(order.createdAt).toLocaleDateString("vi-VN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <Badge
          variant="outline"
          className={`${statusCfg.bg} ${statusCfg.color} border font-medium text-sm px-3 py-1`}
        >
          <StatusIcon className="h-4 w-4 mr-1.5" />
          {t(`orderStatus.${order.status}`)}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden">
            <div className="px-4 md:px-6 py-4 bg-[#186BA3]/5 border-b border-[#186BA3]/10">
              <h2 className="text-sm font-semibold text-[#186BA3] flex items-center gap-2">
                <Package className="h-4 w-4" />
                {t("items")} ({order.items.length})
              </h2>
            </div>
            <div className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 px-4 md:px-6 py-4"
                >
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                    <Image
                      src={getImageUrl(item.product?.imageUrls, {
                        width: 112,
                        fallbackSize: 56,
                      })}
                      alt={item.productName}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm line-clamp-1">
                      {item.productName}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {t("unitPrice")}: {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-gray-900 shrink-0">
                    {formatPrice(Number(item.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Status Timeline */}
          {order.statusLogs.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-4">
                <Clock className="h-4 w-4 text-[#186BA3]" />
                {t("statusTimeline")}
              </h2>
              <div className="relative pl-6">
                <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-200" />
                <div className="space-y-4">
                  {order.statusLogs.map((log, idx) => {
                    const logCfg = STATUS_CONFIG[log.status] || STATUS_CONFIG.created;
                    return (
                      <div key={log.id} className="relative flex gap-3">
                        <div
                          className={`absolute -left-6 top-1 h-3.5 w-3.5 rounded-full border-2 bg-white ${
                            idx === 0
                              ? "border-[#186BA3] bg-[#186BA3]"
                              : "border-gray-300"
                          }`}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={`${logCfg.bg} ${logCfg.color} border text-xs`}
                            >
                              {t(`orderStatus.${log.status}`)}
                            </Badge>
                            <span className="text-xs text-gray-400">
                              {new Date(log.changedAt).toLocaleDateString(
                                "vi-VN",
                                {
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </span>
                          </div>
                          {log.note && (
                            <p className="text-xs text-gray-500 mt-1">
                              {log.note}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Info */}
        <div className="lg:col-span-1 space-y-6">
          {/* Shipping Info */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
            <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-3">
              <MapPin className="h-4 w-4 text-[#186BA3]" />
              {t("shippingInfo")}
            </h2>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-gray-500">{t("recipient")}:</span>{" "}
                <span className="font-medium text-gray-900">
                  {order.shippingName}
                </span>
              </div>
              <div>
                <span className="text-gray-500">{t("phone")}:</span>{" "}
                <span className="font-medium text-gray-900">{order.phone}</span>
              </div>
              <div>
                <span className="text-gray-500">{t("address")}:</span>{" "}
                <span className="font-medium text-gray-900">
                  {order.address}
                </span>
              </div>
              {order.shippingProvider && (
                <div>
                  <span className="text-gray-500">{t("shippingProvider")}:</span>{" "}
                  <span className="font-medium text-gray-900">
                    {order.shippingProvider}
                  </span>
                </div>
              )}
              {order.trackingCode && (
                <div>
                  <span className="text-gray-500">{t("trackingCode")}:</span>{" "}
                  <span className="font-mono font-medium text-gray-900">
                    {order.trackingCode}
                  </span>
                </div>
              )}
              {order.estimatedDeliveryDate && (
                <div>
                  <span className="text-gray-500">
                    {t("estimatedDelivery")}:
                  </span>{" "}
                  <span className="font-medium text-gray-900">
                    {new Date(order.estimatedDeliveryDate).toLocaleDateString(
                      "vi-VN"
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Payment & Status */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
            <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-3">
              <CreditCard className="h-4 w-4 text-[#186BA3]" />
              {t("paymentMethod")}
            </h2>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium text-gray-900">
                  {order.paymentMethod.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">{t("paymentStatus")}:</span>
                <Badge
                  variant="outline"
                  className={`${PAYMENT_STATUS_COLORS[order.paymentStatus]} border text-xs`}
                >
                  {t(`paymentStatuses.${order.paymentStatus}`)}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">{t("deliveryStatus")}:</span>
                <Badge
                  variant="outline"
                  className={`${DELIVERY_STATUS_COLORS[order.deliveryStatus]} border text-xs`}
                >
                  {t(`deliveryStatuses.${order.deliveryStatus}`)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Order Note */}
          {order.note && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-3">
                <FileText className="h-4 w-4 text-[#186BA3]" />
                {t("note")}
              </h2>
              <p className="text-sm text-gray-600">{order.note}</p>
            </div>
          )}

          {/* Price Summary */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">{t("subtotal")}</span>
                <span className="font-medium">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
              {Number(order.totalDiscount) > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("discount")}</span>
                  <span className="font-medium text-green-600">
                    -{formatPrice(order.totalDiscount)}
                  </span>
                </div>
              )}
              {Number(order.shippingFee) > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-500">{t("shippingFee")}</span>
                  <span className="font-medium">
                    {formatPrice(order.shippingFee)}
                  </span>
                </div>
              )}
              <div className="border-t border-gray-100 pt-2 mt-2">
                <div className="flex justify-between items-baseline">
                  <span className="font-medium text-gray-600">
                    {t("total")}
                  </span>
                  <span className="text-xl font-bold text-[#186BA3] italic">
                    {formatPrice(order.totalPaid)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
