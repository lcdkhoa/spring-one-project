"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2, ChevronUp, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useCartStore, type CartItemData } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import { Link, useRouter } from "@/i18n/routing";
import { formatPrice, getImageUrl } from "@/lib/format";

function CartItemRow({
  item,
  selected,
  onSelect,
  onQuantityChange,
  onNoteChange,
  onRemove,
  isMutating,
}: {
  item: CartItemData;
  selected: boolean;
  onSelect: (checked: boolean) => void;
  onQuantityChange: (quantity: number) => void;
  onNoteChange: (note: string) => void;
  onRemove: () => void;
  isMutating: boolean;
}) {
  const t = useTranslations("Cart");
  const itemTotal = Number(item.price) * item.quantity;

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <div className="flex items-center gap-4 py-5 px-4 md:px-6">
        {/* Checkbox */}
        <input
          type="checkbox"
          className="h-5 w-5 rounded border-gray-300 text-[#186BA3] focus:ring-[#186BA3] accent-[#186BA3] shrink-0 cursor-pointer"
          checked={selected}
          onChange={(e) => onSelect(e.target.checked)}
        />

        {/* Product Image */}
        <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0">
          <Image
            src={getImageUrl(item.product.imageUrls, { width: 160, fallbackSize: 80 })}
            alt={item.product.name}
            fill
            className="object-cover"
            unoptimized
          />
        </div>

        {/* Product Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-sm md:text-base line-clamp-2">
            {item.product.name}
          </h3>
        </div>

        {/* Unit Price */}
        <div className="hidden md:block text-sm text-gray-600 shrink-0 w-28 text-center">
          {formatPrice(item.price)}
        </div>

        {/* Quantity Controls */}
        <div className="flex items-center border border-gray-300 rounded-lg bg-gray-50 overflow-hidden shrink-0">
            <button
            className="px-2.5 py-1.5 text-gray-600 hover:bg-gray-200 transition-colors text-sm disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            onClick={() => onQuantityChange(Math.max(1, item.quantity - 1))}
            disabled={isMutating || item.quantity <= 1}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-8 text-center text-sm font-medium border-x border-gray-300 py-1.5 bg-white">
            {item.quantity}
          </span>
          <button
            className="px-2.5 py-1.5 text-gray-600 hover:bg-gray-200 transition-colors text-sm disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            onClick={() => onQuantityChange(item.quantity + 1)}
            disabled={isMutating}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Item Total */}
        <div className="font-bold text-[#186BA3] shrink-0 w-28 text-right text-sm md:text-base">
          {formatPrice(itemTotal)}
        </div>

        {/* Delete Button */}
        <Button
          variant="ghost"
          size="icon"
          className="text-red-400 hover:text-red-600 hover:bg-red-50 shrink-0"
          onClick={onRemove}
          disabled={isMutating}
        >
          <Trash2 className="h-4.5 w-4.5" />
        </Button>
      </div>

      {/* Note */}
      <div className="px-4 md:px-6 pb-4 ml-9 md:ml-11">
        <label className="text-xs text-gray-500 mb-1 block">
          {t("addNote")}
        </label>
        <textarea
          className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3] transition-colors cursor-text"
          rows={2}
          maxLength={500}
          placeholder={t("notePlaceholder")}
          defaultValue={item.note || ""}
          onBlur={(e) => {
            if (e.target.value !== (item.note || "")) {
              onNoteChange(e.target.value);
            }
          }}
        />
      </div>
    </div>
  );
}

export default function CartPage() {
  const t = useTranslations("Cart");
  const { isAuthenticated } = useAuthStore();
  const { cart, isLoading, isMutating, fetchCart, updateItem, removeItem } =
    useCartStore();
  const router = useRouter();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

  useEffect(() => {
    if (cart?.items) {
      setSelectedIds(new Set(cart.items.map((i) => i.id)));
    }
  }, [cart?.items]);

  const items = cart?.items || [];

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(items.map((i) => i.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectItem = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleQuantityChange = useCallback(
    async (itemId: string, quantity: number) => {
      try {
        await updateItem(itemId, { quantity });
      } catch {
        toast.error(t("updateError"));
      }
    },
    [updateItem, t]
  );

  const handleNoteChange = useCallback(
    async (itemId: string, note: string) => {
      try {
        await updateItem(itemId, { note: note || null });
      } catch {
        toast.error(t("updateError"));
      }
    },
    [updateItem, t]
  );

  const handleRemoveItem = useCallback(
    async (itemId: string) => {
      try {
        await removeItem(itemId);
      } catch {
        toast.error(t("removeError"));
      }
    },
    [removeItem, t]
  );

  const selectedTotal = items
    .filter((i) => selectedIds.has(i.id))
    .reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  const allSelected = items.length > 0 && selectedIds.size === items.length;

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen">
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm">
          <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
          <p className="text-gray-500 mb-6">{t("loginRequired")}</p>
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
      {/* Title */}
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8 italic">
        {t("title")}
      </h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm">
          <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
          <h2 className="text-lg font-semibold text-gray-700 mb-2">
            {t("emptyCart")}
          </h2>
          <p className="text-gray-500 mb-6">{t("emptyCartDescription")}</p>
          <Link href="/products">
            <Button className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold">
              {t("continueShopping")}
            </Button>
          </Link>
        </div>
      ) : (
        <>
          {/* Cart Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden">
            {/* Table Header */}
            <div className="flex items-center gap-4 px-4 md:px-6 py-4 bg-[#186BA3]/5 border-b border-[#186BA3]/10">
              <input
                type="checkbox"
                className="h-5 w-5 rounded border-gray-300 text-[#186BA3] focus:ring-[#186BA3] accent-[#186BA3] shrink-0 cursor-pointer"
                checked={allSelected}
                onChange={(e) => handleSelectAll(e.target.checked)}
              />
              <span className="text-sm font-semibold text-[#186BA3] flex-1">
                {t("selectAll", { count: items.length })}
              </span>
              <span className="hidden md:block text-sm font-semibold text-[#186BA3] w-28 text-center">
                {t("unitPrice")}
              </span>
              <span className="text-sm font-semibold text-[#186BA3] w-[108px] text-center">
                {t("quantity")}
              </span>
              <span className="text-sm font-semibold text-[#186BA3] w-28 text-right">
                {t("itemTotal")}
              </span>
              <div className="w-10 shrink-0" />
            </div>

            {/* Cart Items */}
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                selected={selectedIds.has(item.id)}
                onSelect={(checked) => handleSelectItem(item.id, checked)}
                onQuantityChange={(qty) => handleQuantityChange(item.id, qty)}
                onNoteChange={(note) => handleNoteChange(item.id, note)}
                onRemove={() => handleRemoveItem(item.id)}
                isMutating={isMutating}
              />
            ))}
          </div>

          {/* Bottom Bar */}
          <div className="sticky bottom-0 mt-6 bg-white rounded-2xl shadow-sm border border-gray-100/50 p-4 md:p-6 flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-sm md:text-base font-medium text-gray-600">
                {t("totalPrice")}
              </span>
              <span className="text-xl md:text-2xl font-bold text-[#186BA3] italic">
                {formatPrice(selectedTotal)}
              </span>
            </div>
            <Button
              className="h-12 px-8 bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold text-[15px] shadow-md shadow-[#186BA3]/20 rounded-xl"
              disabled={selectedIds.size === 0}
              onClick={() => {
                const itemIds = Array.from(selectedIds).join(",");
                router.push(`/checkout?items=${itemIds}`);
              }}
            >
              {t("placeOrder")}
            </Button>
          </div>

          {/* Back to Top */}
          <div className="flex justify-center mt-8 mb-4">
            <button
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <ChevronUp className="h-4 w-4" />
              {t("backToTop")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
