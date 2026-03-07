import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Star } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number | null;
  imageUrl: string | null;
  categoryName?: string;
  rating?: number | null;
  ratingCount?: number;
  isNew?: boolean;
}

export function ProductCard({ product }: { product: Product }) {
  const t = useTranslations("Products");
  // Format price to VND
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price) + "đ";
  };

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  // Placeholder rating stats if not available
  const rating = product.rating || 4.8;
  const ratingCount = product.ratingCount || 278;

  const getImageUrl = (url: string | null) => {
    const defaultImage = "https://placehold.co/400x400/png?text=Product";
    if (!url) return defaultImage;
    if (url.startsWith("http") || url.startsWith("/")) return url;

    // Cloudinary ID handling
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    if (cloudName) {
      return `https://res.cloudinary.com/${cloudName}/image/upload/w_500,q_auto,f_auto/${url}`;
    }
    return defaultImage;
  };

  const imageUrl = getImageUrl(product.imageUrl);

  return (
    <Card className="group flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg border-muted/60 rounded-2xl bg-white shadow-sm border-0">
      <div className="p-3 relative aspect-[1] overflow-hidden bg-white rounded-t-2xl">
        <Link
          href={`/products/${product.id}`}
          className="block h-full w-full relative rounded-xl overflow-hidden"
        >
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            unoptimized
          />
        </Link>
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          {product.isNew && (
            <Badge className="bg-blue-600 hover:bg-blue-700">New</Badge>
          )}
          {discount > 0 && (
            <Badge variant="destructive" className="bg-red-500">
              -{discount}%
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="flex flex-col flex-1 p-4 pt-1">
        <Link
          href={`/products/${product.id}`}
          className="hover:opacity-80 transition-opacity"
        >
          <h3 className="font-bold text-[17px] text-[#186BA3] line-clamp-2 leading-tight min-h-[42px]">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1 mt-2">
          <div className="flex text-amber-400">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-3.5 h-3.5 ${
                  star <= Math.round(rating) ? "fill-current" : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <span className="text-[13px] font-bold text-[#186BA3] ml-1">
            {rating.toString().replace(".", ",")}
          </span>
          <span className="text-[13px] text-gray-500/80">
            {t("ratingCount", { count: ratingCount })}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-[17px] text-[#186BA3]">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-[13px] text-gray-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          <Button
            size="icon"
            variant="outline"
            className="h-8 w-8 rounded-full border-[#186BA3] text-[#186BA3] hover:bg-[#186BA3] hover:text-white shrink-0 hover:scale-105 transition-all"
          >
            <Plus className="h-5 w-5" strokeWidth={2.5} />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
