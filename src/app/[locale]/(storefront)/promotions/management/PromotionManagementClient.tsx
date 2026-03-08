"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Tag,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
  Save,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  CalendarClock,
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
  DialogFooter,
} from "@/components/ui/dialog";
import { fetchApi } from "@/lib/api";
import { formatPrice } from "@/lib/format";

interface PromotionData {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  maxDiscount: string | null;
  minOrderAmount: string;
  usageLimit: number | null;
  usageCount: number;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  createdAt: string;
  usages: { id: string }[];
}

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface FormState {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  maxDiscount: string;
  minOrderAmount: string;
  usageLimit: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

const EMPTY_FORM: FormState = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  maxDiscount: "",
  minOrderAmount: "0",
  usageLimit: "",
  startDate: "",
  endDate: "",
  isActive: true,
};

function toLocalDatetimeValue(isoString: string | null): string {
  if (!isoString) return "";
  const d = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatShortDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function getPromoStatus(
  promo: PromotionData
): "active" | "inactive" | "expired" | "upcoming" {
  if (!promo.isActive) return "inactive";
  const now = new Date();
  // Only check endDate if it exists
  if (promo.endDate && now > new Date(promo.endDate)) return "expired";
  // Only check startDate if it exists
  if (promo.startDate && now < new Date(promo.startDate)) return "upcoming";
  return "active";
}

const STATUS_CONFIG: Record<
  string,
  { icon: typeof Clock; color: string; bg: string }
> = {
  active: {
    icon: CheckCircle2,
    color: "text-emerald-700",
    bg: "bg-emerald-50 border-emerald-200",
  },
  inactive: {
    icon: XCircle,
    color: "text-gray-600",
    bg: "bg-gray-50 border-gray-200",
  },
  expired: {
    icon: XCircle,
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
  },
  upcoming: {
    icon: CalendarClock,
    color: "text-blue-700",
    bg: "bg-blue-50 border-blue-200",
  },
};

export function PromotionManagementClient() {
  const t = useTranslations("PromotionManagement");

  const [promotions, setPromotions] = useState<PromotionData[]>([]);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [filterActive, setFilterActive] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<PromotionData | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [deleteTarget, setDeleteTarget] = useState<PromotionData | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const loadPromotions = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      params.set("page", String(currentPage));
      params.set("limit", "20");
      if (filterActive === "true") params.set("activeOnly", "true");

      const res = await fetchApi<{
        data: PromotionData[];
        pagination: PaginationData;
      }>(`/api/admin/promotions?${params.toString()}`);

      setPromotions(res.data);
      setPagination(res.pagination);
    } catch {
      toast.error(t("toast.loadError"));
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, filterActive, t]);

  useEffect(() => {
    loadPromotions();
  }, [loadPromotions]);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!form.code.trim()) {
      errors.code = t("fields.code") + " is required";
    }

    const discountVal = parseFloat(form.discountValue);
    if (isNaN(discountVal) || discountVal <= 0) {
      errors.discountValue = t("fields.discountValue") + " must be positive";
    } else if (form.discountType === "percentage" && discountVal > 100) {
      errors.discountValue = "Percentage cannot exceed 100%";
    }

    if (form.maxDiscount && parseFloat(form.maxDiscount) <= 0) {
      errors.maxDiscount = t("fields.maxDiscount") + " must be positive";
    }

    const minOrder = parseFloat(form.minOrderAmount);
    if (isNaN(minOrder) || minOrder < 0) {
      errors.minOrderAmount = t("fields.minOrderAmount") + " cannot be negative";
    }

    if (
      form.usageLimit &&
      (parseInt(form.usageLimit) <= 0 ||
        !Number.isInteger(parseFloat(form.usageLimit)))
    ) {
      errors.usageLimit = t("fields.usageLimit") + " must be a positive integer";
    }

    // Date validation: only required when both are provided
    if (form.startDate && form.endDate) {
      if (new Date(form.endDate) <= new Date(form.startDate)) {
        errors.endDate = "End date must be after start date";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openCreateDialog = () => {
    setEditingPromo(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditDialog = (promo: PromotionData) => {
    setEditingPromo(promo);
    setForm({
      code: promo.code,
      discountType: promo.discountType,
      discountValue: String(Number(promo.discountValue)),
      maxDiscount: promo.maxDiscount ? String(Number(promo.maxDiscount)) : "",
      minOrderAmount: String(Number(promo.minOrderAmount)),
      usageLimit: promo.usageLimit != null ? String(promo.usageLimit) : "",
      startDate: promo.startDate ? toLocalDatetimeValue(promo.startDate) : "",
      endDate: promo.endDate ? toLocalDatetimeValue(promo.endDate) : "",
      isActive: promo.isActive,
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setIsSaving(true);

      const payload = {
        code: form.code.toUpperCase().trim(),
        discountType: form.discountType,
        discountValue: parseFloat(form.discountValue),
        maxDiscount: form.maxDiscount ? parseFloat(form.maxDiscount) : null,
        minOrderAmount: parseFloat(form.minOrderAmount) || 0,
        usageLimit: form.usageLimit ? parseInt(form.usageLimit) : null,
        // Explicitly send null when empty — signals "no restriction"
        startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
        isActive: form.isActive,
      };

      if (editingPromo) {
        await fetchApi(`/api/admin/promotions/${editingPromo.id}`, {
          method: "PATCH",
          data: payload,
        });
        toast.success(t("toast.updateSuccess"));
      } else {
        await fetchApi("/api/admin/promotions", {
          method: "POST",
          data: payload,
        });
        toast.success(t("toast.createSuccess"));
      }

      setFormOpen(false);
      loadPromotions();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "";
      if (message.includes("already exists")) {
        toast.error(t("toast.codeExists"));
      } else {
        toast.error(editingPromo ? t("toast.updateError") : t("toast.createError"));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const openDeleteDialog = (promo: PromotionData) => {
    setDeleteTarget(promo);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await fetchApi(`/api/admin/promotions/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast.success(t("toast.deleteSuccess"));
      setDeleteOpen(false);
      setDeleteTarget(null);
      loadPromotions();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "";
      if (message.includes("already been used")) {
        toast.error("Cannot delete – this promotion has already been used in orders.");
      } else {
        toast.error(t("toast.deleteError"));
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const updateField = (field: keyof FormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  if (isLoading && promotions.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen flex justify-center items-center">
        <Loading size="lg" showText />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 italic">
            {t("title")}
          </h1>
          {pagination && (
            <p className="text-sm text-muted-foreground mt-1">
              {t("stats", { total: pagination.total })}
            </p>
          )}
        </div>
        <Button
          className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white"
          onClick={openCreateDialog}
        >
          <Plus className="h-4 w-4 mr-2" />
          {t("createPromotion")}
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="h-4 w-4 text-[#186BA3]" />
          <span className="text-sm font-semibold text-gray-700">
            {t("tableHeaders.status")}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { value: "", label: t("filterAll") },
            { value: "true", label: t("filterActive") },
            { value: "false", label: t("filterInactive") },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                setFilterActive(opt.value);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filterActive === opt.value
                  ? "bg-[#186BA3] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#186BA3]/5 border-b border-[#186BA3]/10">
                <th className="text-left px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.code")}
                </th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.type")}
                </th>
                <th className="text-right px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.value")}
                </th>
                <th className="text-right px-4 py-3 text-sm font-semibold text-[#186BA3] hidden md:table-cell">
                  {t("tableHeaders.minOrder")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.usage")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3] hidden lg:table-cell">
                  {t("tableHeaders.validity")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.status")}
                </th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-[#186BA3]">
                  {t("tableHeaders.actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {promotions.map((promo) => {
                const status = getPromoStatus(promo);
                const statusCfg = STATUS_CONFIG[status];
                const StatusIcon = statusCfg.icon;

                return (
                  <tr
                    key={promo.id}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    {/* Code */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Tag className="h-3.5 w-3.5 text-[#186BA3] shrink-0" />
                        <span className="text-sm font-mono font-semibold text-gray-900">
                          {promo.code}
                        </span>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={
                          promo.discountType === "percentage"
                            ? "bg-violet-50 text-violet-700 border-violet-200 text-xs"
                            : "bg-amber-50 text-amber-700 border-amber-200 text-xs"
                        }
                      >
                        {t(`discountTypes.${promo.discountType}`)}
                      </Badge>
                    </td>

                    {/* Value */}
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm font-semibold text-gray-900">
                        {promo.discountType === "percentage"
                          ? `${Number(promo.discountValue)}%`
                          : formatPrice(promo.discountValue)}
                      </span>
                      {promo.maxDiscount && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          max {formatPrice(promo.maxDiscount)}
                        </p>
                      )}
                    </td>

                    {/* Min order */}
                    <td className="px-4 py-3 text-right hidden md:table-cell">
                      <span className="text-sm text-gray-600">
                        {Number(promo.minOrderAmount) > 0
                          ? formatPrice(promo.minOrderAmount)
                          : "—"}
                      </span>
                    </td>

                    {/* Usage */}
                    <td className="px-4 py-3 text-center">
                      <span className="text-sm text-gray-700">
                        {promo.usageLimit != null
                          ? t("usageOf", {
                              count: promo.usageCount,
                              limit: promo.usageLimit,
                            })
                          : t("usageUnlimited", { count: promo.usageCount })}
                      </span>
                      {promo.usageLimit != null && (
                        <div className="w-full mt-1 bg-gray-100 rounded-full h-1">
                          <div
                            className="bg-[#186BA3] rounded-full h-1 transition-all"
                            style={{
                              width: `${Math.min(
                                100,
                                (promo.usageCount / promo.usageLimit) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      )}
                    </td>

                    {/* Validity */}
                    <td className="px-4 py-3 text-center hidden lg:table-cell">
                      {!promo.startDate && !promo.endDate ? (
                        <span className="text-xs font-medium text-amber-600">
                          {t("validityNoExpiry")}
                        </span>
                      ) : !promo.startDate && promo.endDate ? (
                        <p className="text-xs text-gray-500">
                          {t("validityUntil", {
                            date: formatShortDate(promo.endDate),
                          })}
                        </p>
                      ) : promo.startDate && !promo.endDate ? (
                        <p className="text-xs text-gray-500">
                          {t("validityFrom", {
                            date: formatShortDate(promo.startDate),
                          })}
                        </p>
                      ) : (
                        <>
                          <p className="text-xs text-gray-500">
                            {formatShortDate(promo.startDate!)}
                          </p>
                          <p className="text-xs text-gray-400">→</p>
                          <p className="text-xs text-gray-500">
                            {formatShortDate(promo.endDate!)}
                          </p>
                        </>
                      )}
                    </td>

                    {/* Status badge */}
                    <td className="px-4 py-3 text-center">
                      <Badge
                        variant="outline"
                        className={`${statusCfg.bg} ${statusCfg.color} border text-xs`}
                      >
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {t(`promoStatus.${status}`)}
                      </Badge>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-[#186BA3] hover:bg-[#186BA3]/10"
                          onClick={() => openEditDialog(promo)}
                          title={t("edit")}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-red-500 hover:bg-red-50"
                          onClick={() => openDeleteDialog(promo)}
                          title={t("delete")}
                          disabled={
                            promo.usages != null && promo.usages.length > 0
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {promotions.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-16 text-center text-sm text-gray-500"
                  >
                    <Tag className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    {t("noPromotions")}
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

      {/* Create / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Tag className="h-5 w-5 text-[#186BA3]" />
              {editingPromo
                ? t("editDialog.title")
                : t("createDialog.title")}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 mt-2">
            {/* Code + Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  {t("fields.code")}
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  className={`block w-full rounded-lg border px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3] ${
                    formErrors.code
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  placeholder={t("fields.codePlaceholder")}
                  value={form.code}
                  onChange={(e) =>
                    updateField("code", e.target.value.toUpperCase())
                  }
                />
                {formErrors.code && (
                  <p className="text-xs text-red-500">{formErrors.code}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  {t("fields.discountType")}
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <select
                  className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3]"
                  value={form.discountType}
                  onChange={(e) =>
                    updateField(
                      "discountType",
                      e.target.value as "percentage" | "fixed"
                    )
                  }
                >
                  <option value="percentage">
                    {t("discountTypes.percentage")}
                  </option>
                  <option value="fixed">{t("discountTypes.fixed")}</option>
                </select>
              </div>
            </div>

            {/* Discount value + Max discount */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  {t("fields.discountValue")}
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max={form.discountType === "percentage" ? 100 : undefined}
                  step="0.01"
                  className={`block w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3] ${
                    formErrors.discountValue
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  placeholder={
                    form.discountType === "percentage"
                      ? t("fields.discountValueHintPercent")
                      : t("fields.discountValueHintFixed")
                  }
                  value={form.discountValue}
                  onChange={(e) => updateField("discountValue", e.target.value)}
                />
                {formErrors.discountValue && (
                  <p className="text-xs text-red-500">
                    {formErrors.discountValue}
                  </p>
                )}
                <p className="text-xs text-gray-400">
                  {form.discountType === "percentage"
                    ? t("fields.discountValueHintPercent")
                    : t("fields.discountValueHintFixed")}
                </p>
              </div>

              {form.discountType === "percentage" && (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">
                    {t("fields.maxDiscount")}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    className={`block w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3] ${
                      formErrors.maxDiscount
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200"
                    }`}
                    placeholder={t("fields.maxDiscountPlaceholder")}
                    value={form.maxDiscount}
                    onChange={(e) => updateField("maxDiscount", e.target.value)}
                  />
                  {formErrors.maxDiscount && (
                    <p className="text-xs text-red-500">
                      {formErrors.maxDiscount}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Min order + Usage limit */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  {t("fields.minOrderAmount")}
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  className={`block w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3] ${
                    formErrors.minOrderAmount
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  placeholder={t("fields.minOrderAmountPlaceholder")}
                  value={form.minOrderAmount}
                  onChange={(e) =>
                    updateField("minOrderAmount", e.target.value)
                  }
                />
                {formErrors.minOrderAmount && (
                  <p className="text-xs text-red-500">
                    {formErrors.minOrderAmount}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  {t("fields.usageLimit")}
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  className={`block w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3] ${
                    formErrors.usageLimit
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  placeholder={t("fields.usageLimitPlaceholder")}
                  value={form.usageLimit}
                  onChange={(e) => updateField("usageLimit", e.target.value)}
                />
                {formErrors.usageLimit && (
                  <p className="text-xs text-red-500">{formErrors.usageLimit}</p>
                )}
              </div>
            </div>

            {/* Start + End date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  {t("fields.startDate")}
                  <span className="ml-1.5 text-xs font-normal text-gray-400">
                    ({t("fields.startDateHint")})
                  </span>
                </label>
                <input
                  type="datetime-local"
                  className={`block w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3] ${
                    formErrors.startDate
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  value={form.startDate}
                  onChange={(e) => updateField("startDate", e.target.value)}
                />
                {formErrors.startDate && (
                  <p className="text-xs text-red-500">{formErrors.startDate}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">
                  {t("fields.endDate")}
                  <span className="ml-1.5 text-xs font-normal text-gray-400">
                    ({t("fields.endDateHint")})
                  </span>
                </label>
                <input
                  type="datetime-local"
                  className={`block w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 focus:border-[#186BA3] ${
                    formErrors.endDate
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  value={form.endDate}
                  onChange={(e) => updateField("endDate", e.target.value)}
                />
                {formErrors.endDate && (
                  <p className="text-xs text-red-500">{formErrors.endDate}</p>
                )}
              </div>
            </div>

            {/* Fraud warning: no end date + no usage limit */}
            {!form.endDate && !form.usageLimit && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
                <span className="shrink-0 mt-0.5">⚠</span>
                <span>{t("warningNoExpiry")}</span>
              </div>
            )}

            {/* Is Active toggle */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
              <label
                htmlFor="isActive"
                className="text-sm font-medium text-gray-700 cursor-pointer flex-1"
              >
                {t("fields.isActive")}
              </label>
              <button
                id="isActive"
                type="button"
                role="switch"
                aria-checked={form.isActive}
                onClick={() => updateField("isActive", !form.isActive)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#186BA3]/30 ${
                  form.isActive ? "bg-[#186BA3]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    form.isActive ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              onClick={() => setFormOpen(false)}
              disabled={isSaving}
            >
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
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              {t("deleteDialog.title")}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600 mt-2">
            {t("deleteDialog.description", {
              code: deleteTarget?.code ?? "",
            })}
          </p>
          <DialogFooter className="mt-4 gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              disabled={isDeleting}
            >
              {t("deleteDialog.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4 mr-1" />
              )}
              {t("deleteDialog.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
