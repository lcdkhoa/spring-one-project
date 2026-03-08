"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "@/i18n/routing";
import { Minus, Plus } from "lucide-react";
import { formatPrice } from "@/lib/format";

interface ProductActionsProps {
  productId: string;
  price: number;
  stock: number;
}

export function ProductActions({
  productId,
  price,
  stock,
}: ProductActionsProps) {
  const t = useTranslations("Products");
  const tCart = useTranslations("Cart");
  const { isAuthenticated, user } = useAuthStore();
  const isAdmin = user?.roleCode === "admin";
  const { addToCart } = useCartStore();
  const router = useRouter();

  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isBuying, setIsBuying] = useState(false);

  const subtotal = price * quantity;

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > stock) return stock;
      return next;
    });
  };

  const handleInputChange = (value: string) => {
    const num = parseInt(value, 10);
    if (isNaN(num) || num < 1) {
      setQuantity(1);
    } else if (num > stock) {
      setQuantity(stock);
    } else {
      setQuantity(num);
    }
  };

  const handleAddToCart = async () => {
    if (isAdmin) {
      toast.error(tCart("adminCannotAddToCart"));
      return;
    }
    if (!isAuthenticated) {
      toast.warning(tCart("loginRequired"));
      router.push("/login");
      return;
    }

    try {
      setIsAdding(true);
      await addToCart(productId, quantity);
      toast.success(tCart("addSuccess"));
    } catch {
      toast.error(tCart("addError"));
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (isAdmin) {
      toast.error(tCart("adminCannotAddToCart"));
      return;
    }
    if (!isAuthenticated) {
      toast.warning(tCart("loginRequired"));
      router.push("/login");
      return;
    }

    try {
      setIsBuying(true);
      await addToCart(productId, quantity);
      router.push("/cart");
    } catch {
      toast.error(tCart("addError"));
    } finally {
      setIsBuying(false);
    }
  };

  const isDisabled = stock === 0;

  return (
    <div className="border border-gray-200 rounded-2xl p-5 shadow-sm lg:sticky lg:top-24 bg-white flex flex-col">
      <h3 className="font-bold text-gray-900 mb-4 hidden lg:block">
        {t("quantity")}
      </h3>

      {/* Quantity Selection */}
      <div className="flex lg:flex-col items-center lg:items-center gap-4 mb-6">
        <span className="flex lg:hidden w-24 text-sm text-gray-500 shrink-0">
          {t("quantity")}
        </span>
        <div className="flex-1 lg:flex-none flex justify-between items-center gap-3 w-full">
          <div className="flex items-center border border-gray-300 rounded-lg bg-gray-50 overflow-hidden shrink-0 lg:w-full lg:justify-between">
            <button
              className="px-3 py-2 text-gray-600 hover:bg-gray-200 transition-colors w-10 lg:w-12 flex items-center justify-center font-medium disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              onClick={() => handleQuantityChange(-1)}
              disabled={isDisabled || quantity <= 1}
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="text"
              inputMode="numeric"
              className="w-12 lg:flex-1 text-center border-x border-gray-300 py-2 text-sm outline-none bg-white font-medium cursor-text"
              value={quantity}
              onChange={(e) => handleInputChange(e.target.value)}
              disabled={isDisabled}
            />
            <button
              className="px-3 py-2 text-gray-600 hover:bg-gray-200 transition-colors w-10 lg:w-12 flex items-center justify-center font-medium disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              onClick={() => handleQuantityChange(1)}
              disabled={isDisabled || quantity >= stock}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs text-gray-500 lg:hidden shrink-0">
            {stock} {t("availableShort")}
          </span>
        </div>
      </div>

      <div className="text-xs text-gray-500 mb-6 hidden lg:block text-center border-b border-gray-100 pb-4">
        {t("availableLong", { count: stock })}
      </div>

      {/* Total Price Estimate */}
      <div className="hidden lg:flex justify-between items-center mb-6">
        <span className="text-gray-500 font-medium text-sm">
          {t("subtotal")}
        </span>
        <span className="text-xl font-bold text-[#186BA3]">
          {formatPrice(subtotal)}
        </span>
      </div>

      {/* Buttons */}
      {isAdmin ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm text-amber-700 font-medium">
          {tCart("adminCannotPurchase")}
        </div>
      ) : (
        <div className="flex lg:flex-col gap-3">
          <Button
            className="flex-1 lg:w-full h-12 bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold text-[15px] shadow-md shadow-[#186BA3]/20"
            disabled={isDisabled || isBuying}
            onClick={handleBuyNow}
          >
            {isBuying ? (
              <span className="animate-pulse">{t("buyNow")}</span>
            ) : (
              t("buyNow")
            )}
          </Button>
          <Button
            variant="outline"
            className="flex-1 lg:w-full h-12 text-[#186BA3] border-[#186BA3] bg-[#186BA3]/5 hover:bg-[#186BA3]/10 font-semibold text-[15px]"
            disabled={isDisabled || isAdding}
            onClick={handleAddToCart}
          >
            {isAdding ? (
              <span className="animate-pulse">{t("addToCart")}</span>
            ) : (
              t("addToCart")
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
