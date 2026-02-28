import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  category: string;
  isNew?: boolean;
}

export function ProductCard({ product }: { product: Product }) {
  // Format price to VND
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  return (
    <Card className="group flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg border-muted/60">
      <CardHeader className="p-0 relative aspect-square overflow-hidden bg-white">
        <Link href={`/products/${product.id}`} className="block h-full w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            unoptimized
          />
        </Link>
        <div className="absolute top-2 right-2 flex flex-col gap-2">
          {product.isNew && (
            <Badge className="bg-blue-600 hover:bg-blue-700">New</Badge>
          )}
          {discount > 0 && (
            <Badge variant="destructive" className="bg-red-500">
              -{discount}%
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col flex-1 p-4">
        <div className="text-xs text-muted-foreground mb-1">
          {product.category}
        </div>
        <Link href={`/products/${product.id}`} className="hover:underline">
          <h3 className="font-semibold text-sm line-clamp-2 leading-tight">
            {product.name}
          </h3>
        </Link>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <div className="flex flex-col">
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
            <span className="font-bold text-primary">
              {formatPrice(product.price)}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button className="w-full gap-2 transition-transform active:scale-95">
          <ShoppingCart className="h-4 w-4" />
          <span className="hidden sm:inline">Add to Cart</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
