"use client";

import { useState } from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingCart, Check } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "@/i18n/routing";
import { formatPrice, getImageUrl } from "@/lib/format";

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number | null;
  imageUrl: string | null;
  stock?: number;
}

interface AddToCartDrawerProps {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const NOTE_MAX_LENGTH = 500;

export function AddToCartDrawer({
  product,
  open,
  onOpenChange,
}: AddToCartDrawerProps) {
  const t = useTranslations("Cart");
  const { isAuthenticated, user } = useAuthStore();
  const isAdmin = user?.roleCode === "admin";
  const { addToCart } = useCartStore();
  const router = useRouter();

  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalPrice = product.price * quantity;
  const stock = product.stock ?? 0;
  const isInStock = stock > 0;

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (stock > 0 && next > stock) return stock;
      return next;
    });
  };

  const handleAddToCart = async () => {
    if (isAdmin) {
      toast.error(t("adminCannotAddToCart"));
      return;
    }
    if (!isAuthenticated) {
      toast.warning(t("loginRequired"));
      router.push("/login");
      return;
    }

    try {
      setIsSubmitting(true);
      await addToCart(product.id, quantity, note || null);
      toast.success(t("addSuccess"));
      setQuantity(1);
      setNote("");
      onOpenChange(false);
    } catch {
      toast.error(t("addError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewCart = () => {
    onOpenChange(false);
    router.push("/cart");
  };

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="flex flex-col w-full sm:max-w-md p-0 gap-0"
      >
        <SheetTitle className="sr-only">{product.name}</SheetTitle>
        <SheetDescription className="sr-only">{product.name}</SheetDescription>

        {/* Hero Image Area */}
        <div className="relative w-full h-[200px] bg-gradient-to-br from-[#e8f4fd] via-[#d1e8f5] to-[#bddcee] flex items-center justify-center shrink-0">
          <div className="relative w-[140px] h-[140px] rounded-2xl overflow-hidden bg-white shadow-lg">
            <Image
              src={getImageUrl(product.imageUrl, { width: 300 })}
              alt={product.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>

          {/* Floating close button */}
          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-3.5 left-3.5 w-8 h-8 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-white shadow-sm transition-all cursor-pointer"
          >
            <span className="text-sm font-medium">&times;</span>
          </button>

          {/* Stock badge */}
          <Badge
            className={`absolute top-3.5 right-3.5 text-[11px] font-bold gap-1.5 ${
              isInStock
                ? "bg-emerald-500 hover:bg-emerald-600"
                : "bg-red-500 hover:bg-red-600"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${isInStock ? "bg-emerald-200" : "bg-red-200"}`}
            />
            {isInStock ? t("inStock") : t("outOfStock")}
          </Badge>

          {/* Discount badge */}
          {discount > 0 && (
            <Badge
              variant="destructive"
              className="absolute top-3.5 right-[90px] bg-red-500 text-[11px] font-bold"
            >
              -{discount}%
            </Badge>
          )}
        </div>

        {/* Float Info Card */}
        <div className="mx-4 -mt-7 relative z-10 bg-white rounded-2xl p-5 shadow-md border border-gray-100/50">
          <h3 className="font-bold text-[17px] text-gray-900 leading-snug mb-3 line-clamp-2">
            {product.name}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-[22px] font-extrabold text-[#186BA3]">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-[13px] text-gray-400 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
            {isInStock && (
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                {t("stockAvailable", { count: stock })}
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
          {/* Quantity Section */}
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-3">
              {t("quantity")}
            </p>
            <div className="flex items-center justify-between">
              {/* Quantity Controls */}
              <div className="flex items-center bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <button
                  className="w-11 h-11 flex items-center justify-center text-[#186BA3] hover:bg-[#186BA3]/5 transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" strokeWidth={2.5} />
                </button>
                <span className="w-12 h-11 flex items-center justify-center text-[17px] font-bold text-gray-900 border-x border-gray-200 tabular-nums bg-white">
                  {quantity}
                </span>
                <button
                  className="w-11 h-11 flex items-center justify-center text-[#186BA3] hover:bg-[#186BA3]/5 transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  onClick={() => handleQuantityChange(1)}
                  disabled={stock > 0 && quantity >= stock}
                >
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                </button>
              </div>

              {/* Inline Subtotal */}
              <div className="text-right">
                <p className="text-[15px] font-bold text-[#186BA3]">
                  {formatPrice(totalPrice)}
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {t("subtotalCalc", {
                    qty: quantity,
                    price: formatPrice(product.price),
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Note Section */}
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-3">
              {t("addNote")}
            </p>
            <textarea
              className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-y min-h-[68px] max-h-[200px] bg-white focus:outline-none focus:ring-2 focus:ring-[#186BA3]/20 focus:border-[#186BA3] transition-colors cursor-text"
              maxLength={NOTE_MAX_LENGTH}
              placeholder={t("notePlaceholder2")}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <p className="text-right text-[11px] text-gray-300 mt-1.5">
              {t("noteCharCount", {
                count: note.length,
                max: NOTE_MAX_LENGTH,
              })}
            </p>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="shrink-0 px-4 pb-5 pt-2 space-y-3">
          {/* Highlighted Total Bar */}
          <div className="bg-[#186BA3]/5 rounded-2xl px-5 py-4 flex items-center justify-between border border-[#186BA3]/10">
            <span className="text-[14px] font-semibold text-gray-600">
              {t("totalLabel")}
            </span>
            <span className="text-[24px] font-extrabold text-[#186BA3]">
              {formatPrice(totalPrice)}
            </span>
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 h-[50px] rounded-xl text-[#186BA3] border-[#186BA3] hover:bg-[#186BA3]/5 font-bold text-[14px] gap-2"
              onClick={handleViewCart}
            >
              <ShoppingCart className="h-4 w-4" />
              {t("viewCart")}
            </Button>
            <Button
              className="flex-1 h-[50px] rounded-xl bg-gradient-to-r from-[#186BA3] to-[#1a7ab8] hover:from-[#155d8e] hover:to-[#186BA3] text-white font-bold text-[14px] shadow-lg shadow-[#186BA3]/25 gap-2"
              onClick={handleAddToCart}
              disabled={isSubmitting || !isInStock}
            >
              {isSubmitting ? (
                <span className="animate-pulse">{t("addToCart")}</span>
              ) : (
                <>
                  <Check className="h-4 w-4" strokeWidth={3} />
                  {t("addToCart")}
                </>
              )}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
