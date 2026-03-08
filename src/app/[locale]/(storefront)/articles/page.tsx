import { ArticleCard } from "@/components/storefront/ArticleCard";
import {
  getArticles,
  countArticles,
} from "@/app/api/articles/services/articles.service";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { BookOpen } from "lucide-react";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

export default async function ArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { locale } = await params;
  const sParams = await searchParams;

  setRequestLocale(locale);
  const t = await getTranslations("Articles");

  const page =
    typeof sParams.page === "string" ? parseInt(sParams.page, 10) : 1;
  const limit = 12;
  const search =
    typeof sParams.search === "string" ? sParams.search : undefined;
  const offset = (page - 1) * limit;

  const [items, total] = await Promise.all([
    getArticles({ limit, offset, publishedOnly: true, search }),
    countArticles({ publishedOnly: true, search }),
  ]);

  const totalPages = Math.ceil(total / limit);

  const buildUrl = (newPage: number) => {
    const qp = new URLSearchParams();
    if (newPage > 1) qp.set("page", newPage.toString());
    if (search) qp.set("search", search);
    const qs = qp.toString();
    return `/articles${qs ? `?${qs}` : ""}`;
  };

  const breadcrumbItems = [
    { label: t("breadcrumbHome"), href: "/" },
    { label: t("title") },
  ];

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <Breadcrumbs items={breadcrumbItems} />

      {/* Articles grid */}
      {items.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">{t("noArticles")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              readMoreLabel={t("readMore")}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex justify-center">
          <Pagination>
            <PaginationContent>
              {page > 1 && (
                <PaginationItem>
                  <PaginationPrevious href={buildUrl(page - 1)}>
                    {t("pagination.previous")}
                  </PaginationPrevious>
                </PaginationItem>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
                )
                .map((p, idx, arr) => (
                  <>
                    {idx > 0 && arr[idx - 1] !== p - 1 && (
                      <PaginationItem key={`ellipsis-${p}`}>
                        <span className="px-3 py-2 text-gray-400">…</span>
                      </PaginationItem>
                    )}
                    <PaginationItem key={p}>
                      <PaginationLink
                        href={buildUrl(p)}
                        isActive={p === page}
                        className={cn(
                          p === page &&
                            "bg-[#186BA3] text-white border-[#186BA3] hover:bg-[#186BA3]/90"
                        )}
                      >
                        {p}
                      </PaginationLink>
                    </PaginationItem>
                  </>
                ))}
              {page < totalPages && (
                <PaginationItem>
                  <PaginationNext href={buildUrl(page + 1)}>
                    {t("pagination.next")}
                  </PaginationNext>
                </PaginationItem>
              )}
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
