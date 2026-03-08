"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { fetchApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Package,
  ImagePlus,
  Video,
  FileText,
  X,
  Loader2,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Category {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
}

interface ProductDescription {
  id: string;
  contentId: string;
}

interface Product {
  id: string;
  sku: string;
  code: string;
  name: string;
  brand: string | null;
  price: string;
  stock: number;
  imageUrls: string | null;
  videoUrl: string | null;
  specs: Record<string, unknown> | null;
  weight: string | null;
  isActive: boolean;
  categoryId: string;
  descriptionId: string | null;
  description: ProductDescription | null;
  category: Category;
}

interface ProductForm {
  name: string;
  sku: string;
  code: string;
  brand: string;
  price: string;
  stock: string;
  categoryId: string;
  weight: string;
  specs: string;
  isActive: boolean;
  imageUrls: string;
  videoUrl: string;
  descriptionContentId: string;
}

const EMPTY_FORM: ProductForm = {
  name: "",
  sku: "",
  code: "",
  brand: "",
  price: "",
  stock: "0",
  categoryId: "",
  weight: "",
  specs: "",
  isActive: true,
  imageUrls: "",
  videoUrl: "",
  descriptionContentId: "",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatPrice(price: string) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(price));
}

function getImageUrl(url: string | null, size: number = 80) {
  if (!url) return null;
  if (url.startsWith("http") || url.startsWith("/")) return url;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (cloudName) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/w_${size},h_${size},c_fill/${url}`;
  }
  return null;
}

// ── Image Preview ─────────────────────────────────────────────────────────────

function ImagePreviewList({
  publicIds,
  onRemove,
}: {
  publicIds: string[];
  onRemove: (id: string) => void;
}) {
  if (!publicIds.length) return null;

  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {publicIds.map((id) => {
        const imgSrc = getImageUrl(id, 80);
        return (
          <div
            key={id}
            className="relative group w-20 h-20 rounded-lg overflow-hidden border border-border"
          >
            {imgSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imgSrc}
                alt={id}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted text-xs text-muted-foreground p-1 break-all">
                {id}
              </div>
            )}
            <button
              type="button"
              onClick={() => onRemove(id)}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ── Product Form Dialog ────────────────────────────────────────────────────────

function ProductFormDialog({
  open,
  onClose,
  onSaved,
  categories,
  editingProduct,
  t,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  categories: Category[];
  editingProduct: Product | null;
  t: ReturnType<typeof useTranslations<"ProductManagement">>;
}) {
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [imagePublicIds, setImagePublicIds] = useState<string[]>([]);
  const [videoPublicId, setVideoPublicId] = useState<string>("");
  const [descriptionContentId, setDescriptionContentId] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const descInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingProduct) {
      setForm({
        name: editingProduct.name,
        sku: editingProduct.sku,
        code: editingProduct.code,
        brand: editingProduct.brand || "",
        price: editingProduct.price,
        stock: String(editingProduct.stock),
        categoryId: editingProduct.categoryId,
        weight: editingProduct.weight || "",
        specs: editingProduct.specs
          ? JSON.stringify(editingProduct.specs, null, 2)
          : "",
        isActive: editingProduct.isActive,
        imageUrls: editingProduct.imageUrls || "",
        videoUrl: editingProduct.videoUrl || "",
        descriptionContentId:
          editingProduct.description?.contentId || "",
      });
      setImagePublicIds(
        editingProduct.imageUrls
          ? editingProduct.imageUrls.split(",").filter(Boolean)
          : []
      );
      setVideoPublicId(editingProduct.videoUrl || "");
      setDescriptionContentId(
        editingProduct.description?.contentId || ""
      );
    } else {
      setForm(EMPTY_FORM);
      setImagePublicIds([]);
      setVideoPublicId("");
      setDescriptionContentId("");
    }
  }, [editingProduct, open]);

  const handleField = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleUploadImages = async (files: FileList) => {
    const remaining = 5 - imagePublicIds.length;
    if (remaining <= 0) {
      toast.error(t("toast.maxImages"));
      return;
    }
    const selected = Array.from(files).slice(0, remaining);
    const fd = new FormData();
    selected.forEach((f) => fd.append("images", f));

    setUploading(true);
    try {
      const res = await fetch("/api/admin/products/upload", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || t("toast.uploadError"));
      }
      const { data } = await res.json();
      const newIds = (data.imageUrls as string).split(",").filter(Boolean);
      setImagePublicIds((prev) => [...prev, ...newIds].slice(0, 5));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("toast.uploadError"));
    } finally {
      setUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleUploadVideo = async (file: File) => {
    const fd = new FormData();
    fd.append("video", file);

    setUploading(true);
    try {
      const res = await fetch("/api/admin/products/upload", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || t("toast.uploadError"));
      }
      const { data } = await res.json();
      setVideoPublicId(data.videoUrl || "");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("toast.uploadError"));
    } finally {
      setUploading(false);
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  };

  const removeImage = (id: string) => {
    setImagePublicIds((prev) => prev.filter((p) => p !== id));
  };

  const handleUploadDescription = async (file: File) => {
    const fd = new FormData();
    fd.append("description", file);

    setUploading(true);
    try {
      const res = await fetch("/api/admin/products/upload-description", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || t("toast.uploadDescError"));
      }
      const { data } = await res.json();
      setDescriptionContentId(data.contentId);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : t("toast.uploadDescError")
      );
    } finally {
      setUploading(false);
      if (descInputRef.current) descInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let specsObj: Record<string, unknown> | null = null;
      if (form.specs.trim()) {
        try {
          specsObj = JSON.parse(form.specs);
        } catch {
          toast.error(t("toast.invalidJson"));
          setSaving(false);
          return;
        }
      }

      const payload = {
        name: form.name,
        sku: form.sku,
        code: form.code,
        brand: form.brand || null,
        price: form.price,
        stock: parseInt(form.stock || "0"),
        categoryId: form.categoryId,
        weight: form.weight || null,
        specs: specsObj,
        isActive: form.isActive,
        imageUrls: imagePublicIds.join(",") || null,
        videoUrl: videoPublicId || null,
        descriptionContentId: descriptionContentId || null,
      };

      if (editingProduct) {
        await fetchApi(`/api/admin/products/${editingProduct.id}`, {
          method: "PATCH",
          data: payload,
        });
        toast.success(t("toast.updateSuccess"));
      } else {
        await fetchApi("/api/admin/products", {
          method: "POST",
          data: payload,
        });
        toast.success(t("toast.createSuccess"));
      }

      onSaved();
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : editingProduct
            ? t("toast.updateError")
            : t("toast.createError")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingProduct ? t("editProduct") : t("addProduct")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1: Name */}
          <div>
            <label className="text-sm font-medium mb-1 block">
              {t("form.name")} <span className="text-red-500">*</span>
            </label>
            <Input
              name="name"
              value={form.name}
              onChange={handleField}
              placeholder={t("form.namePlaceholder")}
              required
            />
          </div>

          {/* Row 2: SKU + Code */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">
                {t("form.sku")} <span className="text-red-500">*</span>
              </label>
              <Input
                name="sku"
                value={form.sku}
                onChange={handleField}
                placeholder={t("form.skuPlaceholder")}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">
                {t("form.code")} <span className="text-red-500">*</span>
              </label>
              <Input
                name="code"
                value={form.code}
                onChange={handleField}
                placeholder={t("form.codePlaceholder")}
                required
              />
            </div>
          </div>

          {/* Row 3: Brand + Category */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">
                {t("form.brand")}
              </label>
              <Input
                name="brand"
                value={form.brand}
                onChange={handleField}
                placeholder={t("form.brandPlaceholder")}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">
                {t("form.category")} <span className="text-red-500">*</span>
              </label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleField}
                required
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring cursor-pointer"
              >
                <option value="">{t("form.selectCategory")}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Price + Stock + Weight */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">
                {t("form.price")} <span className="text-red-500">*</span>
              </label>
              <Input
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleField}
                placeholder={t("form.pricePlaceholder")}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">
                {t("form.stock")}
              </label>
              <Input
                name="stock"
                type="number"
                min="0"
                value={form.stock}
                onChange={handleField}
                placeholder={t("form.stockPlaceholder")}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">
                {t("form.weight")}
              </label>
              <Input
                name="weight"
                type="number"
                min="0"
                step="0.001"
                value={form.weight}
                onChange={handleField}
                placeholder={t("form.weightPlaceholder")}
              />
            </div>
          </div>

          {/* Specs JSON */}
          <div>
            <label className="text-sm font-medium mb-1 block">
              {t("form.specs")}
            </label>
            <textarea
              name="specs"
              value={form.specs}
              onChange={handleField}
              placeholder={t("form.specsPlaceholder")}
              rows={3}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring font-mono resize-none cursor-text"
            />
          </div>

          {/* Is Active */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              name="isActive"
              checked={form.isActive}
              onChange={handleField}
              className="h-4 w-4 rounded border-input cursor-pointer"
            />
            <label
              htmlFor="isActive"
              className="text-sm font-medium cursor-pointer"
            >
              {t("form.isActive")}
            </label>
          </div>

          {/* Images Upload */}
          <div>
            <label className="text-sm font-medium mb-1 block">
              {t("form.images")} ({imagePublicIds.length}/5)
            </label>
            <p className="text-xs text-muted-foreground mb-2">
              {t("form.imagesHint")}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || imagePublicIds.length >= 5}
                onClick={() => imageInputRef.current?.click()}
              >
                <ImagePlus className="h-4 w-4 mr-1" />
                {t("form.uploadImages")}
              </Button>
              {uploading && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </div>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) handleUploadImages(e.target.files);
              }}
            />
            <ImagePreviewList
              publicIds={imagePublicIds}
              onRemove={removeImage}
            />
          </div>

          {/* Video Upload */}
          <div>
            <label className="text-sm font-medium mb-1 block">
              {t("form.video")}
            </label>
            <p className="text-xs text-muted-foreground mb-2">
              {t("form.videoHint")}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || !!videoPublicId}
                onClick={() => videoInputRef.current?.click()}
              >
                <Video className="h-4 w-4 mr-1" />
                {t("form.uploadVideo")}
              </Button>
              {videoPublicId && (
                <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded text-xs">
                  <Video className="h-3 w-3" />
                  <span className="max-w-[160px] truncate">
                    {videoPublicId}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVideoPublicId("")}
                    className="ml-1 text-destructive cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) handleUploadVideo(e.target.files[0]);
              }}
            />
          </div>

          {/* Markdown Description Upload */}
          <div>
            <label className="text-sm font-medium mb-1 block">
              {t("form.description")}
            </label>
            <p className="text-xs text-muted-foreground mb-2">
              {t("form.descriptionHint")}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || !!descriptionContentId}
                onClick={() => descInputRef.current?.click()}
              >
                <FileText className="h-4 w-4 mr-1" />
                {t("form.uploadDescription")}
              </Button>
              {uploading && !descriptionContentId && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
              {descriptionContentId && (
                <div className="flex items-center gap-1 px-2 py-1 bg-emerald-500/10 text-emerald-600 rounded text-xs">
                  <FileText className="h-3 w-3" />
                  <span>{t("form.descriptionUploaded")}</span>
                  <button
                    type="button"
                    onClick={() => setDescriptionContentId("")}
                    className="ml-1 text-destructive cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
            <input
              ref={descInputRef}
              type="file"
              accept=".md,.markdown"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0])
                  handleUploadDescription(e.target.files[0]);
              }}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              {t("form.cancel")}
            </Button>
            <Button type="submit" disabled={saving || uploading}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("form.submitting")}
                </>
              ) : (
                t("form.submit")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Delete Confirm Dialog ─────────────────────────────────────────────────────

function DeleteConfirmDialog({
  open,
  product,
  onClose,
  onDeleted,
  t,
}: {
  open: boolean;
  product: Product | null;
  onClose: () => void;
  onDeleted: () => void;
  t: ReturnType<typeof useTranslations<"ProductManagement">>;
}) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!product) return;
    setDeleting(true);
    try {
      await fetchApi(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      toast.success(t("toast.deleteSuccess"));
      onDeleted();
      onClose();
    } catch {
      toast.error(t("toast.deleteError"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("confirmDelete.title")}</DialogTitle>
          <DialogDescription>
            {t("confirmDelete.description", { name: product?.name ?? "" })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={deleting}>
            {t("confirmDelete.cancel")}
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t("confirmDelete.confirm")}
              </>
            ) : (
              t("confirmDelete.confirm")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Product Table ─────────────────────────────────────────────────────────────

function ProductTable({
  products,
  onEdit,
  onDelete,
  t,
}: {
  products: Product[];
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  t: ReturnType<typeof useTranslations<"ProductManagement">>;
}) {
  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
        <Package className="h-10 w-10 opacity-30" />
        <p className="text-sm">{t("noProducts")}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="text-left px-4 py-3 font-medium text-muted-foreground w-16">
              {t("tableHeaders.image")}
            </th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">
              {t("tableHeaders.name")}
            </th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">
              {t("tableHeaders.sku")}
            </th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">
              {t("tableHeaders.brand")}
            </th>
            <th className="text-right px-4 py-3 font-medium text-muted-foreground">
              {t("tableHeaders.price")}
            </th>
            <th className="text-right px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">
              {t("tableHeaders.stock")}
            </th>
            <th className="text-center px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">
              {t("tableHeaders.status")}
            </th>
            <th className="text-center px-4 py-3 font-medium text-muted-foreground">
              {t("tableHeaders.actions")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {products.map((p) => {
            const firstImage = p.imageUrls ? p.imageUrls.split(",")[0] : null;
            const imgSrc = getImageUrl(firstImage, 60);

            return (
              <tr
                key={p.id}
                className="hover:bg-muted/30 transition-colors group"
              >
                {/* Image */}
                <td className="px-4 py-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-border bg-muted flex items-center justify-center flex-shrink-0">
                    {imgSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imgSrc}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Package className="h-5 w-5 text-muted-foreground opacity-40" />
                    )}
                  </div>
                </td>
                {/* Name + Code */}
                <td className="px-4 py-3">
                  <div className="font-medium line-clamp-1">{p.name}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {p.code}
                  </div>
                </td>
                {/* SKU */}
                <td className="px-4 py-3 hidden md:table-cell text-muted-foreground font-mono text-xs">
                  {p.sku}
                </td>
                {/* Brand */}
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground text-xs">
                  {p.brand || "—"}
                </td>
                {/* Price */}
                <td className="px-4 py-3 text-right font-medium tabular-nums">
                  {formatPrice(p.price)}
                </td>
                {/* Stock */}
                <td className="px-4 py-3 text-right hidden sm:table-cell">
                  <span
                    className={
                      p.stock === 0
                        ? "text-red-500 font-medium"
                        : "text-foreground"
                    }
                  >
                    {p.stock.toLocaleString()}
                  </span>
                </td>
                {/* Status */}
                <td className="px-4 py-3 text-center hidden sm:table-cell">
                  <Badge
                    className={
                      p.isActive
                        ? "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-emerald-200"
                        : "bg-zinc-500/10 text-zinc-500 hover:bg-zinc-500/15 border-zinc-200"
                    }
                  >
                    {p.isActive ? t("status.active") : t("status.inactive")}
                  </Badge>
                </td>
                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => onEdit(p)}
                      title={t("editProduct")}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => onDelete(p)}
                      title={t("deleteProduct")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ── Main Client Component ─────────────────────────────────────────────────────

export function ProductManagementClient() {
  const t = useTranslations("ProductManagement");

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([
        fetchApi<{ data: Category[] }>("/api/admin/categories"),
        fetchApi<{ data: Product[] }>("/api/admin/products?limit=200"),
      ]);
      setCategories(catRes.data);
      setProducts(prodRes.data);
    } catch {
      toast.error(t("toast.loadError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      activeCategory === "all" || p.categoryId === activeCategory;
    const matchesSearch =
      !search || p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const openCreate = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setFormOpen(true);
  };

  const openDelete = (p: Product) => {
    setDeletingProduct(p);
    setDeleteOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-screen-xl mx-auto px-4 md:px-6 py-4 md:py-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Package className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                {t("title")}
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("stats", {
                  products: products.length,
                  categories: categories.length,
                })}
              </p>
            </div>
          </div>
          <Button onClick={openCreate} className="gap-2 shrink-0 shadow-sm">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">{t("addProduct")}</span>
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-screen-xl mx-auto px-4 md:px-6 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="text-sm">{t("loading")}</span>
            </div>
          </div>
        ) : (
          <Tabs value={activeCategory} onValueChange={setActiveCategory}>
            {/* Tab List + Search */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
              <TabsList className="overflow-x-auto justify-start h-auto flex-wrap gap-1 bg-muted/60 p-1 rounded-xl shrink-0">
                <TabsTrigger
                  value="all"
                  className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm text-sm"
                >
                  {t("allCategories")}
                  <span className="ml-1.5 text-xs text-muted-foreground">
                    ({products.length})
                  </span>
                </TabsTrigger>
                {categories.map((c) => {
                  const count = products.filter(
                    (p) => p.categoryId === c.id
                  ).length;
                  return (
                    <TabsTrigger
                      key={c.id}
                      value={c.id}
                      className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm text-sm"
                    >
                      {c.name}
                      <span className="ml-1.5 text-xs text-muted-foreground">
                        ({count})
                      </span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              <div className="relative flex-1 max-w-sm ml-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  className="pl-9 bg-card"
                  placeholder={t("searchPlaceholder")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Tab Content */}
            <TabsContent value={activeCategory}>
              <ProductTable
                products={filteredProducts}
                onEdit={openEdit}
                onDelete={openDelete}
                t={t}
              />
            </TabsContent>
          </Tabs>
        )}
      </div>

      {/* Dialogs */}
      <ProductFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={loadData}
        categories={categories}
        editingProduct={editingProduct}
        t={t}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        product={deletingProduct}
        onClose={() => setDeleteOpen(false)}
        onDeleted={loadData}
        t={t}
      />
    </div>
  );
}
