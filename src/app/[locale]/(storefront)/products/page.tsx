import { ProductCard } from "@/components/storefront/ProductCard";
import { db } from "@/db";
import {
  getProducts,
  countProducts,
} from "@/app/api/products/services/products.service";
import Link from "next/link";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCategoryIcon } from "@/lib/category-icons";

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { locale } = await params;
  const sParams = await searchParams;

  setRequestLocale(locale);
  const t = await getTranslations("Products");

  const page =
    typeof sParams.page === "string" ? parseInt(sParams.page, 10) : 1;
  const limit = 12; // 12 items per page
  const categoryId =
    typeof sParams.category === "string" ? sParams.category : undefined;
  const search =
    typeof sParams.search === "string" ? sParams.search : undefined;

  const offset = (page - 1) * limit;

  // Fetch data in parallel
  const [categories, items, total] = await Promise.all([
    db.query.categories.findMany({
      where: (c, { eq }) => eq(c.isActive, true),
      orderBy: (c, { asc }) => [asc(c.name)],
    }),
    getProducts({ categoryId, search, limit, offset, activeOnly: true }),
    countProducts({ categoryId, search, activeOnly: true }),
  ]);

  const totalPages = Math.ceil(total / limit);
  const currentCategory = categoryId
    ? categories.find((c) => c.id === categoryId)
    : null;

  const buildUrl = (newPage: number, newCategory?: string) => {
    const params = new URLSearchParams();
    if (newPage > 1) params.set("page", newPage.toString());
    const cat = newCategory !== undefined ? newCategory : categoryId;
    if (cat) params.set("category", cat);
    if (search) params.set("search", search);
    return `/${locale}/products?${params.toString()}`;
  };

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      {/* Mobile: horizontal scroll chip bar */}
      <div className="md:hidden mb-5">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x snap-mandatory">
          <Link
            href={buildUrl(1, "")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap snap-start shrink-0 transition-all",
              !categoryId
                ? "bg-orange-500 text-white shadow-sm shadow-orange-200"
                : "bg-white text-gray-600 border border-gray-200 hover:border-orange-300 hover:text-orange-500"
            )}
          >
            <Flame className="w-4 h-4" />
            <span>{t("all")}</span>
          </Link>

          {categories.map((c) => (
            <Link
              key={c.id}
              href={buildUrl(1, c.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap snap-start shrink-0 transition-all",
                categoryId === c.id
                  ? "bg-[#186BA3] text-white shadow-sm shadow-[#186BA3]/30"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-[#186BA3]/50 hover:text-[#186BA3]"
              )}
            >
              <span className={categoryId === c.id ? "text-white" : "text-gray-400"}>
                {getCategoryIcon(c.code, "w-4 h-4")}
              </span>
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-2 sticky top-24 h-fit">
            <nav className="flex flex-col gap-2">
              <Link
                href={buildUrl(1, "")}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-colors hover:bg-gray-50",
                  !categoryId
                    ? "bg-gray-50 text-orange-500 font-bold"
                    : "text-gray-600"
                )}
              >
                <Flame className="w-5 h-5" />
                <span>{t("all")}</span>
              </Link>

              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={buildUrl(1, c.id)}
                  className={cn(
                    "flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-colors hover:bg-gray-50",
                    categoryId === c.id
                      ? "bg-[#186BA3]/5 text-[#186BA3] font-bold"
                      : "text-gray-600"
                  )}
                >
                  <div
                    className={
                      categoryId === c.id ? "text-[#186BA3]" : "text-gray-400"
                    }
                  >
                    {getCategoryIcon(c.code, "w-5 h-5")}
                  </div>
                  <span>{c.name}</span>
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <Breadcrumbs
            items={[
              { label: t("title") || "Sản phẩm", href: `/${locale}/products` },
              ...(currentCategory ? [{ label: currentCategory.name }] : []),
            ]}
          />
          {items.length === 0 ? (
            <div className="py-20 text-center text-gray-500 bg-white rounded-2xl">
              {t("noProducts")}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={{
                      ...product,
                      price: Number(product.price),
                      rating: product.rating ? Number(product.rating) : null,
                      imageUrl: product.imageUrls
                        ? product.imageUrls.split(",")[0]
                        : null,
                      categoryName: product.category?.name,
                    }}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 flex justify-center">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        {page > 1 ? (
                          <PaginationPrevious
                            href={buildUrl(page - 1)}
                            label={t("pagination.previous")}
                          />
                        ) : (
                          <PaginationPrevious
                            href="#"
                            className="pointer-events-none opacity-50"
                            label={t("pagination.previous")}
                          />
                        )}
                      </PaginationItem>

                      {Array.from({ length: totalPages }).map((_, i) => (
                        <PaginationItem key={i}>
                          <PaginationLink
                            href={buildUrl(i + 1)}
                            isActive={page === i + 1}
                          >
                            {i + 1}
                          </PaginationLink>
                        </PaginationItem>
                      ))}

                      <PaginationItem>
                        {page < totalPages ? (
                          <PaginationNext
                            href={buildUrl(page + 1)}
                            label={t("pagination.next")}
                          />
                        ) : (
                          <PaginationNext
                            href="#"
                            className="pointer-events-none opacity-50"
                            label={t("pagination.next")}
                          />
                        )}
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
