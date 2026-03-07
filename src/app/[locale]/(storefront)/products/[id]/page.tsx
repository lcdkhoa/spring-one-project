import { notFound } from "next/navigation";
import { getProductById } from "@/app/api/products/services/products.service";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { ProductActions } from "@/components/storefront/ProductActions";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Star, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/format";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Products");

  let product;
  try {
    product = await getProductById(id);
  } catch (error) {
    console.error("Failed to fetch product:", error);
    notFound();
  }

  if (!product || !product.isActive) {
    notFound();
  }

  const imageUrls = product.imageUrls ? product.imageUrls.split(",") : [];
  const rating = product.rating ? Number(product.rating) : 4.8;
  const ratingCount = product.ratingCount || 278;

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <Breadcrumbs
        items={[
          { label: t("title") || "Sản phẩm", href: `/${locale}/products` },
          ...(product.category
            ? [
                {
                  label: product.category.name,
                  href: `/${locale}/products?category=${product.category.id}`,
                },
              ]
            : []),
          { label: product.name },
        ]}
      />

      <div className="bg-white rounded-2xl shadow-sm p-4 md:p-6 lg:p-8 mt-4 border border-gray-100/50">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8">
          {/* Left: Image Gallery */}
          <div className="lg:col-span-4 relative">
            <div className="lg:sticky lg:top-24">
              <ProductGallery
                imageUrls={imageUrls}
                productName={product.name}
              />
            </div>
          </div>

          {/* Middle: Product Info */}
          <div className="lg:col-span-5 flex flex-col">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight mb-3">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-1">
                <span className="text-[15px] font-bold text-[#186BA3] border-b border-[#186BA3]">
                  {rating.toString().replace(".", ",")}
                </span>
                <div className="flex text-amber-400 ml-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(rating)
                          ? "fill-current"
                          : "text-gray-200"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="w-px h-4 bg-gray-300"></div>
              <span className="text-[14px] text-gray-500">
                {t("ratingCount", { count: ratingCount })}
              </span>
            </div>

            <div className="bg-gray-50 rounded-xl p-5 mb-6">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#186BA3]">
                  {formatPrice(product.price)}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 pb-4 border-b border-gray-100 items-center">
                <span className="col-span-1 text-sm text-gray-500">
                  {t("sku")}
                </span>
                <span className="col-span-2 text-sm font-medium text-gray-900">
                  {product.sku}
                </span>
              </div>
              {product.brand && (
                <div className="grid grid-cols-3 gap-4 pb-4 border-b border-gray-100 items-center">
                  <span className="col-span-1 text-sm text-gray-500">
                    {t("brand")}
                  </span>
                  <span className="col-span-2 text-sm font-medium text-gray-900">
                    {product.brand}
                  </span>
                </div>
              )}
              <div className="grid grid-cols-3 gap-4 pb-4 border-b border-gray-100 items-center">
                <span className="col-span-1 text-sm text-gray-500">
                  {t("condition")}
                </span>
                <span className="col-span-2 text-sm font-medium text-emerald-600 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  {product.stock > 0 ? t("inStock") : t("outOfStock")}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="lg:col-span-3">
            <ProductActions
              productId={product.id}
              price={Number(product.price)}
              stock={product.stock}
            />
          </div>
        </div>
      </div>

      {/* Product Description Section */}
      <div className="mt-6 bg-white rounded-2xl shadow-sm p-4 md:p-6 lg:p-8 border border-gray-100/50">
        <h2 className="text-xl font-bold text-gray-900 mb-6 uppercase bg-gray-50 p-4 rounded-xl">
          {t("productDescription")}
        </h2>
        <div className="prose prose-sm md:prose-base max-w-none text-gray-700">
          <p>{t("defaultDescription", { name: product.name })}</p>
          {product.description?.contentId ? (
            <p className="mt-4">
              {t("updatingDescription", {
                id: product.description.contentId,
              })}
            </p>
          ) : (
            <p className="mt-4 italic text-gray-500">{t("noDescription")}</p>
          )}
        </div>
      </div>
    </div>
  );
}
