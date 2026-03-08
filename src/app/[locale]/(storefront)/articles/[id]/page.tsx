import { notFound } from "next/navigation";
import { getArticleById } from "@/app/api/articles/services/articles.service";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";
import { ArticleContentRenderer } from "@/components/storefront/ArticleContentRenderer";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getImageUrl } from "@/lib/format";
import Image from "next/image";
import { Calendar, ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/routing";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Articles");

  let article;
  try {
    article = await getArticleById(id);
  } catch (error) {
    console.error("Failed to fetch article:", error);
    notFound();
  }

  if (!article || !article.isPublished) {
    notFound();
  }

  const imageUrl = getImageUrl(article.imageUrl, { width: 1200, fallbackSize: 800 });

  const formattedDate = new Date(article.createdAt).toLocaleDateString(
    locale === "vi" ? "vi-VN" : "en-US",
    { year: "numeric", month: "long", day: "numeric" }
  );

  const breadcrumbItems = [
    { label: t("breadcrumbHome"), href: "/" },
    { label: t("title"), href: "/articles" },
    { label: article.title },
  ];

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen max-w-4xl">
      <Breadcrumbs items={breadcrumbItems} />

      <article className="mt-6">
        {/* Hero image */}
        {article.imageUrl && (
          <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden mb-8 shadow-sm">
            <Image
              src={imageUrl}
              alt={article.title}
              fill
              className="object-cover"
              priority
              unoptimized
            />
          </div>
        )}

        {/* Article header */}
        <header className="mb-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Calendar className="h-4 w-4" />
            <time dateTime={article.createdAt.toISOString()}>{formattedDate}</time>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
            {article.title}
          </h1>
          <p className="mt-4 text-base text-gray-600 leading-relaxed border-l-4 border-[#186BA3]/40 pl-4 italic">
            {article.excerpt}
          </p>
        </header>

        {/* Article content */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6 md:p-8">
          <ArticleContentRenderer
            contentId={article.description?.contentId ?? null}
            noContentText={t("noContent")}
            errorText={t("contentLoadError")}
          />
        </div>

        {/* Back link */}
        <div className="mt-8">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 text-[#186BA3] hover:opacity-80 transition-opacity font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("backToArticles")}
          </Link>
        </div>
      </article>
    </div>
  );
}
