"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import {
  MapPin,
  CreditCard,
  Tag,
  FileText,
  ChevronLeft,
  Plus,
  Check,
  Loader2,
  ShoppingCart,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loading } from "@/components/ui/loading";
import { Badge } from "@/components/ui/badge";
import { useCartStore, type CartItemData } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import { Link, useRouter } from "@/i18n/routing";
import { fetchApi } from "@/lib/api";
import { formatPrice, getImageUrl } from "@/lib/format";

interface UserAddress {
  id: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  district: string | null;
  province: string | null;
  isDefault: boolean;
}

interface PaymentMethod {
  id: string;
  code: string;
  name: string;
}

export default function CheckoutPage() {
  const t = useTranslations("Checkout");
  const { isAuthenticated } = useAuthStore();
  const { cart, isLoading: cartLoading, fetchCart } = useCartStore();
  const router = useRouter();

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlacing, setIsPlacing] = useState(false);

  // Form state
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const [promotionCode, setPromotionCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [orderNote, setOrderNote] = useState("");

  // New address form
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    recipientName: "",
    phone: "",
    addressLine: "",
    district: "",
    province: "",
    isDefault: false,
  });
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  // Get selected cart item IDs from URL params
  const [selectedCartItemIds, setSelectedCartItemIds] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const itemsParam = params.get("items");
    if (itemsParam) {
      setSelectedCartItemIds(itemsParam.split(","));
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

  const loadCheckoutData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [addressRes, paymentRes] = await Promise.all([
        fetchApi<{ data: UserAddress[] }>("/api/user-addresses"),
        fetchApi<{ data: PaymentMethod[] }>("/api/payment-methods"),
      ]);

      setAddresses(addressRes.data);
      setPaymentMethods(paymentRes.data);

      const defaultAddr = addressRes.data.find((a) => a.isDefault);
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
      }
    } catch {
      toast.error(t("orderError"));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (isAuthenticated) {
      loadCheckoutData();
    }
  }, [isAuthenticated, loadCheckoutData]);

  const selectedItems: CartItemData[] =
    cart?.items?.filter((item) => selectedCartItemIds.includes(item.id)) || [];

  const subtotal = selectedItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const total = Math.max(0, subtotal - discount);

  const handleAddAddress = async () => {
    if (
      !newAddress.recipientName ||
      !newAddress.phone ||
      !newAddress.addressLine
    ) {
      return;
    }

    try {
      setIsSavingAddress(true);
      const res = await fetchApi<{ data: UserAddress }>("/api/user-addresses", {
        method: "POST",
        data: {
          ...newAddress,
          district: newAddress.district || null,
          province: newAddress.province || null,
        },
      });

      setAddresses((prev) => [res.data, ...prev]);
      setSelectedAddressId(res.data.id);
      setShowNewAddress(false);
      setNewAddress({
        recipientName: "",
        phone: "",
        addressLine: "",
        district: "",
        province: "",
        isDefault: false,
      });
      toast.success(t("addAddressSuccess"));
    } catch {
      toast.error(t("addAddressError"));
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleApplyPromotion = async () => {
    if (!promotionCode.trim()) return;
    // Promo validation happens server-side during order creation
    setAppliedPromo(promotionCode.trim());
    toast.success(t("promotionApplied"));
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error(t("addressRequired"));
      return;
    }
    if (!selectedPaymentId) {
      toast.error(t("paymentRequired"));
      return;
    }
    if (selectedItems.length === 0) {
      toast.error(t("noItems"));
      return;
    }

    const selectedAddr = addresses.find((a) => a.id === selectedAddressId);
    if (!selectedAddr) return;

    const fullAddress = [
      selectedAddr.addressLine,
      selectedAddr.district,
      selectedAddr.province,
    ]
      .filter(Boolean)
      .join(", ");

    try {
      setIsPlacing(true);
      await fetchApi("/api/orders", {
        method: "POST",
        data: {
          shippingName: selectedAddr.recipientName,
          phone: selectedAddr.phone,
          address: fullAddress,
          paymentMethodId: selectedPaymentId,
          promotionCode: appliedPromo || undefined,
          note: orderNote || undefined,
          cartItemIds: selectedCartItemIds,
        },
      });

      toast.success(t("orderSuccess"));
      await fetchCart();
      router.push("/orders");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : t("orderError");
      toast.error(msg);
    } finally {
      setIsPlacing(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen">
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm">
          <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
          <p className="text-gray-500 mb-6">{t("loginRequired")}</p>
          <Link href="/login">
            <Button className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold">
              {t("backToCart")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading || cartLoading) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen flex justify-center items-center">
        <Loading size="lg" showText />
      </div>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen">
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm">
          <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
          <p className="text-gray-500 mb-6">{t("noItems")}</p>
          <Link href="/cart">
            <Button className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold">
              {t("backToCart")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen max-w-6xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link href="/cart">
          <Button variant="ghost" size="icon" className="shrink-0">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 italic">
          {t("title")}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="h-5 w-5 text-[#186BA3]" />
              <h2 className="text-lg font-semibold text-gray-900">
                {t("shippingInfo")}
              </h2>
            </div>

            {/* Saved Addresses */}
            {addresses.length > 0 && (
              <div className="space-y-3 mb-4">
                <p className="text-sm font-medium text-gray-600">
                  {t("savedAddresses")}
                </p>
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                      selectedAddressId === addr.id
                        ? "border-[#186BA3] bg-[#186BA3]/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      className="mt-1 h-4 w-4 text-[#186BA3] accent-[#186BA3] cursor-pointer"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {addr.recipientName}
                        </span>
                        <span className="text-sm text-gray-500">
                          {addr.phone}
                        </span>
                        {addr.isDefault && (
                          <Badge
                            variant="secondary"
                            className="text-xs bg-[#186BA3]/10 text-[#186BA3]"
                          >
                            {t("defaultBadge")}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {[addr.addressLine, addr.district, addr.province]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {/* Add New Address */}
            {!showNewAddress ? (
              <Button
                variant="outline"
                className="w-full border-dashed border-2 h-12"
                onClick={() => setShowNewAddress(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                {t("addNewAddress")}
              </Button>
            ) : (
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      {t("recipientName")}
                    </label>
                    <Input
                      placeholder={t("recipientNamePlaceholder")}
                      value={newAddress.recipientName}
                      onChange={(e) =>
                        setNewAddress((p) => ({
                          ...p,
                          recipientName: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      {t("phone")}
                    </label>
                    <Input
                      placeholder={t("phonePlaceholder")}
                      value={newAddress.phone}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, phone: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    {t("addressLine")}
                  </label>
                  <Input
                    placeholder={t("addressLinePlaceholder")}
                    value={newAddress.addressLine}
                    onChange={(e) =>
                      setNewAddress((p) => ({
                        ...p,
                        addressLine: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      {t("district")}
                    </label>
                    <Input
                      placeholder={t("districtPlaceholder")}
                      value={newAddress.district}
                      onChange={(e) =>
                        setNewAddress((p) => ({
                          ...p,
                          district: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">
                      {t("province")}
                    </label>
                    <Input
                      placeholder={t("provincePlaceholder")}
                      value={newAddress.province}
                      onChange={(e) =>
                        setNewAddress((p) => ({
                          ...p,
                          province: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded accent-[#186BA3] cursor-pointer"
                    checked={newAddress.isDefault}
                    onChange={(e) =>
                      setNewAddress((p) => ({
                        ...p,
                        isDefault: e.target.checked,
                      }))
                    }
                  />
                  <span className="text-sm text-gray-600">{t("setDefault")}</span>
                </label>
                <div className="flex gap-2">
                  <Button
                    className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white"
                    onClick={handleAddAddress}
                    disabled={
                      isSavingAddress ||
                      !newAddress.recipientName ||
                      !newAddress.phone ||
                      !newAddress.addressLine
                    }
                  >
                    {isSavingAddress && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    {t("saveAddress")}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowNewAddress(false)}
                  >
                    {t("cancel")}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="h-5 w-5 text-[#186BA3]" />
              <h2 className="text-lg font-semibold text-gray-900">
                {t("paymentMethod")}
              </h2>
            </div>
            <div className="space-y-3">
              {paymentMethods.map((pm) => (
                <label
                  key={pm.id}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                    selectedPaymentId === pm.id
                      ? "border-[#186BA3] bg-[#186BA3]/5"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    className="h-4 w-4 text-[#186BA3] accent-[#186BA3] cursor-pointer"
                    checked={selectedPaymentId === pm.id}
                    onChange={() => setSelectedPaymentId(pm.id)}
                  />
                  <span className="font-medium text-gray-900">{pm.name}</span>
                </label>
              ))}
              {paymentMethods.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  {t("selectPayment")}
                </p>
              )}
            </div>
          </div>

          {/* Promotion Code */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Tag className="h-5 w-5 text-[#186BA3]" />
              <h2 className="text-lg font-semibold text-gray-900">
                {t("promotionCode")}
              </h2>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder={t("promotionPlaceholder")}
                value={promotionCode}
                onChange={(e) => setPromotionCode(e.target.value)}
                disabled={!!appliedPromo}
              />
              {appliedPromo ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setAppliedPromo(null);
                    setPromotionCode("");
                    setDiscount(0);
                  }}
                  className="shrink-0"
                >
                  <Check className="h-4 w-4 mr-1 text-green-600" />
                  {appliedPromo}
                </Button>
              ) : (
                <Button
                  className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white shrink-0"
                  onClick={handleApplyPromotion}
                  disabled={!promotionCode.trim()}
                >
                  {t("applyPromotion")}
                </Button>
              )}
            </div>
          </div>

          {/* Order Note */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-5 w-5 text-[#186BA3]" />
              <h2 className="text-lg font-semibold text-gray-900">
                {t("orderNote")}
              </h2>
            </div>
            <textarea
              className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3] transition-colors"
              rows={3}
              maxLength={1000}
              placeholder={t("orderNotePlaceholder")}
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
            />
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6 sticky top-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {t("orderSummary")}
            </h2>

            {/* Items */}
            <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
              {selectedItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                    <Image
                      src={getImageUrl(item.product.imageUrls, {
                        width: 96,
                        fallbackSize: 48,
                      })}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      x{item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 shrink-0">
                    {formatPrice(Number(item.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100 my-4" />

            {/* Price Breakdown */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {t("subtotal")} ({t("itemCount", { count: selectedItems.length })})
                </span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t("discount")}</span>
                  <span className="font-medium text-green-600">
                    -{formatPrice(discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">{t("shippingFee")}</span>
                <span className="font-medium text-green-600">{t("free")}</span>
              </div>
            </div>

            {/* Total */}
            <div className="border-t border-gray-100 my-4" />
            <div className="flex justify-between items-baseline">
              <span className="text-base font-medium text-gray-600">
                {t("total")}
              </span>
              <span className="text-xl font-bold text-[#186BA3] italic">
                {formatPrice(total)}
              </span>
            </div>

            {/* Place Order Button */}
            <Button
              className="w-full h-12 mt-6 bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold text-[15px] shadow-md shadow-[#186BA3]/20 rounded-xl"
              onClick={handlePlaceOrder}
              disabled={isPlacing || !selectedAddressId || !selectedPaymentId}
            >
              {isPlacing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("placing")}
                </>
              ) : (
                t("placeOrder")
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
