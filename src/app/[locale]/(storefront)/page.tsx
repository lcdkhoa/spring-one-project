import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { db } from "@/db";
import { sql } from "drizzle-orm";
import {
  ArrowRight,
  Hammer,
  GraduationCap,
  Box,
  Microscope,
  Bot,
  CircuitBoard,
  Cpu,
} from "lucide-react";
import Link from "next/link";
import { HeroCarousel } from "@/components/storefront/HeroCarousel";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { cn } from "@/lib/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

// Dummy data for fallback or reference if needed, but we'll fetch from DB

const getCategoryIcon = (code: string) => {
  const codes: Record<string, React.ReactNode> = {
    diy: <Hammer className="h-8 w-8" />,
    "hoc-cu": <GraduationCap className="h-8 w-8" />,
    "in-3d": <Box className="h-8 w-8" />,
    "mo-hinh-stem": <Microscope className="h-8 w-8" />,
    robot: <Bot className="h-8 w-8" />,
    "stem-kits": <CircuitBoard className="h-8 w-8" />,
  };
  return codes[code] || <Cpu className="h-8 w-8" />;
};

export default async function StorefrontHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Storefront");

  const categories = await db.query.categories.findMany({
    where: (c, { eq }) => eq(c.isActive, true),
    orderBy: (c, { asc }) => [asc(c.name)],
  });

  const featuredProducts = await db.query.products.findMany({
    where: (p, { eq }) => eq(p.isActive, true),
    orderBy: sql`RANDOM()`,
    limit: 4,
  });

  const formattedProducts = featuredProducts.map((p) => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    imageUrl: p.imageUrls?.split(",")[0] || null,
    isNew:
      new Date().getTime() - new Date(p.createdAt).getTime() <
      7 * 24 * 60 * 60 * 1000, // New if within 7 days
  }));

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-muted px-4 py-20 md:py-32 overflow-hidden">
        {/* Abstract background blobs for modern feel */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[100%] rounded-full bg-primary/10 blur-3xl opacity-50" />
          <div className="absolute -bottom-[20%] -left-[10%] w-[50%] h-[100%] rounded-full bg-blue-500/10 blur-3xl opacity-50" />
        </div>

        <div className="container mx-auto relative z-10 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6 text-center md:text-left">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground">
              Empower Your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">
                DIY Projects
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-[600px] mx-auto md:mx-0">
              Discover top-quality electronic components, development boards,
              and tools for your next big idea. Fast shipping nationwide.
            </p>
            <div className="flex flex-col sm:flex-row justify-end md:justify-end pr-50">
              <Link href="/products">
                <Button size="lg" className="text-md h-12 px-8">
                  Shop Now
                </Button>
              </Link>
            </div>
          </div>
          <div className="flex-1 w-full max-w-md md:max-w-full">
            <HeroCarousel
              images={[
                {
                  desktop: "/banner/lg/banner.png",
                  mobile: "/banner/sx/banner.png",
                },
                {
                  desktop: "/banner/lg/banner2.png",
                  mobile: "/banner/sx/banner2.png",
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            {t("shopByCategory")}
          </h2>
        </div>
        <Carousel
          opts={{
            align: "start",
          }}
          className="w-full relative px-12"
        >
          <CarouselContent className="-ml-4">
            {categories.map((c) => (
              <CarouselItem
                key={c.id}
                className="pl-4 basis-1/2 md:basis-1/3 lg:basis-1/6"
              >
                <Link
                  href={`/${locale}/products?category=${c.id}`}
                  className={cn(
                    "flex flex-col items-center gap-4 p-6 rounded-2xl border bg-card hover:bg-accent hover:text-accent-foreground transition-all duration-300 hover:shadow-md h-full group"
                  )}
                >
                  <div className="p-4 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    {getCategoryIcon(c.code)}
                  </div>
                  <span className="font-semibold text-center line-clamp-1">
                    {c.name}
                  </span>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-0 -translate-x-1/2" />
          <CarouselNext className="absolute right-0 translate-x-1/2" />
        </Carousel>
      </section>

      {/* Featured Products */}
      {formattedProducts.length >= 4 && (
        <section className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              {t("featuredProducts")}
            </h2>
            <Button variant="ghost" className="hidden sm:flex" asChild>
              <Link href="/products">
                {t("viewAll")} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {formattedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/products">{t("viewAllProducts")}</Link>
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
