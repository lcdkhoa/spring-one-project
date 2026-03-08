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
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  BookOpen,
  ImagePlus,
  FileText,
  X,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

// ── Types ─────────────────────────────────────────────────────────────────────

interface ArticleDescription {
  id: string;
  contentId: string;
}

interface Article {
  id: string;
  title: string;
  excerpt: string;
  imageUrl: string | null;
  isPublished: boolean;
  descriptionId: string | null;
  description: ArticleDescription | null;
  createdAt: string;
  updatedAt: string;
}

interface ArticleForm {
  title: string;
  excerpt: string;
  imageUrl: string;
  isPublished: boolean;
  contentId: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const EMPTY_FORM: ArticleForm = {
  title: "",
  excerpt: "",
  imageUrl: "",
  isPublished: true,
  contentId: "",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function getImageUrl(url: string | null, size: number = 80) {
  if (!url) return null;
  if (url.startsWith("http") || url.startsWith("/")) return url;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? process.env.CLOUDINARY_CLOUD_NAME;
  if (cloudName) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/w_${size},h_${size},c_fill/${url}`;
  }
  return null;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// ── Article Form Dialog ────────────────────────────────────────────────────────

function ArticleFormDialog({
  open,
  onClose,
  onSaved,
  editingArticle,
  t,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editingArticle: Article | null;
  t: ReturnType<typeof useTranslations<"ArticleManagement">>;
}) {
  const [form, setForm] = useState<ArticleForm>(EMPTY_FORM);
  const [imagePublicId, setImagePublicId] = useState<string>("");
  const [contentId, setContentId] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const contentInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingArticle) {
      setForm({
        title: editingArticle.title,
        excerpt: editingArticle.excerpt,
        imageUrl: editingArticle.imageUrl || "",
        isPublished: editingArticle.isPublished,
        contentId: editingArticle.description?.contentId || "",
      });
      setImagePublicId(editingArticle.imageUrl || "");
      setContentId(editingArticle.description?.contentId || "");
    } else {
      setForm(EMPTY_FORM);
      setImagePublicId("");
      setContentId("");
    }
  }, [editingArticle, open]);

  const handleField = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleUploadImage = async (file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    setUploading(true);
    try {
      const res = await fetch("/api/admin/articles/upload-image", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || t("toast.uploadImageError"));
      }
      const { data } = await res.json();
      setImagePublicId(data.imageUrl);
      setForm((prev) => ({ ...prev, imageUrl: data.imageUrl }));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : t("toast.uploadImageError")
      );
    } finally {
      setUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleUploadContent = async (file: File) => {
    const fd = new FormData();
    fd.append("content", file);
    setUploading(true);
    try {
      const res = await fetch("/api/admin/articles/upload-content", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || t("toast.uploadContentError"));
      }
      const { data } = await res.json();
      setContentId(data.contentId);
      setForm((prev) => ({ ...prev, contentId: data.contentId }));
      toast.success(t("toast.contentUploaded"));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : t("toast.uploadContentError")
      );
    } finally {
      setUploading(false);
      if (contentInputRef.current) contentInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error(t("form.titleRequired"));
      return;
    }
    if (!form.excerpt.trim()) {
      toast.error(t("form.excerptRequired"));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        imageUrl: form.imageUrl || null,
        isPublished: form.isPublished,
        contentId: contentId || null,
      };

      if (editingArticle) {
        await fetchApi(`/api/admin/articles/${editingArticle.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success(t("toast.updateSuccess"));
      } else {
        await fetchApi("/api/admin/articles", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success(t("toast.createSuccess"));
      }

      onSaved();
      onClose();
    } catch (err) {
      const msg = editingArticle
        ? t("toast.updateError")
        : t("toast.createError");
      toast.error(err instanceof Error ? err.message : msg);
    } finally {
      setSaving(false);
    }
  };

  const isLoading = uploading || saving;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingArticle ? t("editArticle") : t("addArticle")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">
              {t("form.title")} <span className="text-red-500">*</span>
            </label>
            <Input
              name="title"
              value={form.title}
              onChange={handleField}
              placeholder={t("form.titlePlaceholder")}
              maxLength={255}
              disabled={isLoading}
            />
          </div>

          {/* Excerpt */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">
              {t("form.excerpt")} <span className="text-red-500">*</span>
            </label>
            <textarea
              name="excerpt"
              value={form.excerpt}
              onChange={handleField}
              placeholder={t("form.excerptPlaceholder")}
              rows={3}
              disabled={isLoading}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
            />
          </div>

          {/* Thumbnail image */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">
              {t("form.image")}
            </label>
            <p className="text-xs text-muted-foreground">{t("form.imageHint")}</p>

            {imagePublicId && (
              <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden border border-border mb-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    getImageUrl(imagePublicId, 400) ??
                    "https://placehold.co/400x225/png?text=Article"
                  }
                  alt="thumbnail"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePublicId("");
                    setForm((prev) => ({ ...prev, imageUrl: "" }));
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadImage(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLoading}
              onClick={() => imageInputRef.current?.click()}
              className="gap-2"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
              {t("form.uploadImage")}
            </Button>
          </div>

          {/* Markdown content */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">
              {t("form.content")}
            </label>
            <p className="text-xs text-muted-foreground">{t("form.contentHint")}</p>
            {contentId && (
              <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 rounded-md px-3 py-2">
                <FileText className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate">{t("form.contentUploaded")}</span>
                <button
                  type="button"
                  onClick={() => {
                    setContentId("");
                    setForm((prev) => ({ ...prev, contentId: "" }));
                  }}
                  className="text-red-500 hover:text-red-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <input
              ref={contentInputRef}
              type="file"
              accept=".md,.markdown"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadContent(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLoading}
              onClick={() => contentInputRef.current?.click()}
              className="gap-2"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              {t("form.uploadContent")}
            </Button>
          </div>

          {/* isPublished toggle */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isPublished"
              name="isPublished"
              checked={form.isPublished}
              onChange={handleField}
              disabled={isLoading}
              className="h-4 w-4 rounded border-gray-300 text-[#186BA3] focus:ring-[#186BA3]"
            />
            <label
              htmlFor="isPublished"
              className="text-sm font-medium text-gray-700 cursor-pointer select-none"
            >
              {t("form.isPublished")}
            </label>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              {t("form.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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

// ── Confirm Delete Dialog ──────────────────────────────────────────────────────

function ConfirmDeleteDialog({
  open,
  onClose,
  onConfirm,
  articleTitle,
  t,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  articleTitle: string;
  t: ReturnType<typeof useTranslations<"ArticleManagement">>;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("confirmDelete.title")}</DialogTitle>
          <DialogDescription>
            {t("confirmDelete.description", { title: articleTitle })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("confirmDelete.cancel")}
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            {t("confirmDelete.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export function ArticleManagementClient() {
  const t = useTranslations("ArticleManagement");
  const { isAuthenticated } = useAuthStore();

  const [articles, setArticles] = useState<Article[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingArticle, setDeletingArticle] = useState<Article | null>(null);

  const loadArticles = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });
      if (search) params.set("search", search);

      const res = await fetchApi<{ data: Article[]; pagination: Pagination }>(
        `/api/admin/articles?${params.toString()}`
      );
      setArticles(res.data);
      setPagination(res.pagination);
    } catch {
      toast.error(t("toast.loadError"));
    } finally {
      setIsLoading(false);
    }
  }, [page, search, t]);

  useEffect(() => {
    if (isAuthenticated) loadArticles();
  }, [isAuthenticated, loadArticles]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const openCreate = () => {
    setEditingArticle(null);
    setFormOpen(true);
  };

  const openEdit = (article: Article) => {
    setEditingArticle(article);
    setFormOpen(true);
  };

  const openDelete = (article: Article) => {
    setDeletingArticle(article);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingArticle) return;
    try {
      await fetchApi(`/api/admin/articles/${deletingArticle.id}`, {
        method: "DELETE",
      });
      toast.success(t("toast.deleteSuccess"));
      loadArticles();
    } catch {
      toast.error(t("toast.deleteError"));
    } finally {
      setDeleteDialogOpen(false);
      setDeletingArticle(null);
    }
  };

  const handleTogglePublish = async (article: Article) => {
    try {
      await fetchApi(`/api/admin/articles/${article.id}`, {
        method: "PUT",
        body: JSON.stringify({ isPublished: !article.isPublished }),
      });
      toast.success(
        article.isPublished
          ? t("toast.unpublishSuccess")
          : t("toast.publishSuccess")
      );
      loadArticles();
    } catch {
      toast.error(t("toast.updateError"));
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      {/* Header */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#186BA3]/10 rounded-xl">
              <BookOpen className="h-6 w-6 text-[#186BA3]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
              {pagination && (
                <p className="text-sm text-gray-500 mt-0.5">
                  {t("stats", { articles: pagination.total })}
                </p>
              )}
            </div>
          </div>
          <Button
            onClick={openCreate}
            className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white gap-2"
          >
            <Plus className="h-4 w-4" />
            {t("addArticle")}
          </Button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="pl-9 rounded-xl"
            />
          </div>
          <Button type="submit" variant="outline">
            {t("search")}
          </Button>
        </form>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p>{t("noArticles")}</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 w-16">
                    {t("tableHeaders.image")}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    {t("tableHeaders.title")}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">
                    {t("tableHeaders.excerpt")}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 hidden sm:table-cell">
                    {t("tableHeaders.date")}
                  </th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    {t("tableHeaders.status")}
                  </th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    {t("tableHeaders.actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {articles.map((article) => {
                  const imgSrc = getImageUrl(article.imageUrl, 80);
                  return (
                    <tr
                      key={article.id}
                      className="hover:bg-gray-50/60 transition-colors"
                    >
                      {/* Thumbnail */}
                      <td className="px-4 py-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
                          {imgSrc ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={imgSrc}
                              alt={article.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BookOpen className="h-5 w-5 text-gray-300" />
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Title */}
                      <td className="px-4 py-3">
                        <p className="font-medium text-sm text-gray-900 line-clamp-2 max-w-[200px]">
                          {article.title}
                        </p>
                      </td>

                      {/* Excerpt */}
                      <td className="px-4 py-3 hidden md:table-cell">
                        <p className="text-sm text-gray-500 line-clamp-2 max-w-[240px]">
                          {article.excerpt}
                        </p>
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className="text-sm text-gray-500 whitespace-nowrap">
                          {formatDate(article.createdAt)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <Badge
                          variant={article.isPublished ? "default" : "secondary"}
                          className={
                            article.isPublished
                              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                              : "bg-gray-100 text-gray-500"
                          }
                        >
                          {article.isPublished
                            ? t("status.published")
                            : t("status.draft")}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-gray-500 hover:text-[#186BA3]"
                            title={
                              article.isPublished
                                ? t("unpublish")
                                : t("publish")
                            }
                            onClick={() => handleTogglePublish(article)}
                          >
                            {article.isPublished ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-gray-500 hover:text-[#186BA3]"
                            onClick={() => openEdit(article)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-gray-500 hover:text-red-500"
                            onClick={() => openDelete(article)}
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

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">
                {t("paginationInfo", {
                  from: (pagination.page - 1) * pagination.limit + 1,
                  to: Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  ),
                  total: pagination.total,
                })}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  {t("pagination.previous")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t("pagination.next")}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Form Dialog */}
      <ArticleFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={loadArticles}
        editingArticle={editingArticle}
        t={t}
      />

      {/* Delete Confirm Dialog */}
      {deletingArticle && (
        <ConfirmDeleteDialog
          open={deleteDialogOpen}
          onClose={() => {
            setDeleteDialogOpen(false);
            setDeletingArticle(null);
          }}
          onConfirm={handleDelete}
          articleTitle={deletingArticle.title}
          t={t}
        />
      )}
    </div>
  );
}
