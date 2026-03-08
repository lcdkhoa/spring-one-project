import Image from "next/image";
import { Link } from "@/i18n/routing";
import { getImageUrl } from "@/lib/format";
import { ArrowRight } from "lucide-react";

interface ArticleCardProps {
  article: {
    id: string;
    title: string;
    excerpt: string;
    imageUrl: string | null;
    createdAt: Date;
  };
  readMoreLabel: string;
}

function formatArticleDate(date: Date): { day: string; month: string } {
  const d = new Date(date);
  const day = d.getDate().toString().padStart(2, "0");
  const month = d
    .toLocaleString("en-US", { month: "short" })
    .toUpperCase();
  return { day, month };
}

export function ArticleCard({ article, readMoreLabel }: ArticleCardProps) {
  const { day, month } = formatArticleDate(article.createdAt);
  const imageUrl = getImageUrl(article.imageUrl, { width: 600, fallbackSize: 400 });

  return (
    <Link href={`/articles/${article.id}`} className="group block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
        {/* Image container */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={imageUrl}
            alt={article.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            unoptimized
          />
          {/* Date badge */}
          <div className="absolute bottom-3 right-3 bg-[#186BA3] text-white rounded-md px-2.5 py-1.5 text-center leading-none min-w-[44px]">
            <div className="text-base font-bold">{day}</div>
            <div className="text-[10px] font-semibold tracking-wider mt-0.5">
              {month}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-[15px] text-[#186BA3] line-clamp-2 leading-snug min-h-[40px] group-hover:opacity-80 transition-opacity">
            {article.title}
          </h3>
          <p className="mt-2 text-[13px] text-gray-500 line-clamp-2 leading-relaxed min-h-[36px]">
            {article.excerpt}
          </p>
          <div className="mt-3 flex items-center gap-1 text-[13px] font-medium text-[#186BA3] group-hover:gap-2 transition-all">
            <span>{readMoreLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    </Link>
  );
}
