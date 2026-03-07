"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Package,
  Eye,
  ShoppingCart,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  CircleDot,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loading } from "@/components/ui/loading";
import { useAuthStore } from "@/store/useAuthStore";
import { Link } from "@/i18n/routing";
import { fetchApi } from "@/lib/api";
import { formatPrice } from "@/lib/format";

interface OrderItem {
  id: string;
  productName: string;
  quantity: number;
  price: string;
}

interface OrderPaymentMethod {
  id: string;
  name: string;
  code: string;
}

interface OrderData {
  id: string;
  userId: string;
  shippingName: string;
  phone: string;
  address: string;
  totalAmount: string;
  totalDiscount: string;
  totalPaid: string;
  status: string;
  paymentStatus: string;
  deliveryStatus: string;
  note: string | null;
  createdAt: string;
  paymentMethod: OrderPaymentMethod;
  items: OrderItem[];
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

export default function OrdersPage() {
  const t = useTranslations("Orders");
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetchApi<{ data: OrderData[] }>("/api/orders");
      setOrders(res.data);
    } catch {
      toast.error(t("loadError"));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (isAuthenticated) {
      loadOrders();
    }
  }, [isAuthenticated, loadOrders]);

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen">
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm">
          <Package className="h-16 w-16 text-gray-300 mb-4" />
          <p className="text-gray-500 mb-6">{t("noOrders")}</p>
          <Link href="/login">
            <Button className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold">
              {t("continueShopping")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen flex justify-center items-center">
        <Loading size="lg" showText />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen max-w-5xl">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8 italic">
        {t("title")}
      </h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm">
          <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 mb-2">
            {t("noOrders")}
          </h2>
          <Link href="/products">
            <Button className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold mt-4">
              {t("continueShopping")}
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.created;
            const StatusIcon = statusCfg.icon;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 py-4 bg-gray-50/50 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <Package className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-mono text-gray-600">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </span>
                    <span className="text-sm text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <Badge
                    variant="outline"
                    className={`${statusCfg.bg} ${statusCfg.color} border font-medium`}
                  >
                    <StatusIcon className="h-3.5 w-3.5 mr-1" />
                    {t(`orderStatus.${order.status}`)}
                  </Badge>
                </div>

                {/* Order Items Preview */}
                <div className="px-4 md:px-6 py-4">
                  <div className="space-y-2">
                    {order.items.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-gray-700 flex-1 min-w-0 truncate">
                          {item.productName}{" "}
                          <span className="text-gray-400">x{item.quantity}</span>
                        </span>
                        <span className="text-gray-900 font-medium shrink-0 ml-3">
                          {formatPrice(Number(item.price) * item.quantity)}
                        </span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-xs text-gray-400">
                        +{order.items.length - 3} {t("items").toLowerCase()}
                      </p>
                    )}
                  </div>
                </div>

                {/* Order Footer */}
                <div className="flex items-center justify-between px-4 md:px-6 py-4 border-t border-gray-100 bg-gray-50/30">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm text-gray-600">
                      {t("totalAmount")}:
                    </span>
                    <span className="text-lg font-bold text-[#186BA3] italic">
                      {formatPrice(order.totalPaid)}
                    </span>
                  </div>
                  <Link href={`/orders/${order.id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-[#186BA3] border-[#186BA3]/30 hover:bg-[#186BA3]/5"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      {t("viewDetail")}
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
