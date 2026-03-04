import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Cpu, Zap, Box, Wrench } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// Dummy data
const featuredProducts = [
  {
    id: "1",
    name: "Arduino Uno R3 Compatible Board",
    price: 150000,
    originalPrice: 180000,
    imageUrl: "https://placehold.co/400x400/png?text=Arduino+Uno",
    category: "Development Boards",
    isNew: true,
  },
  {
    id: "2",
    name: "Raspberry Pi 4 Model B - 4GB",
    price: 1450000,
    imageUrl: "https://placehold.co/400x400/png?text=Raspberry+Pi+4",
    category: "Development Boards",
  },
  {
    id: "3",
    name: "ESP32 NodeMCU WiFi+Bluetooth",
    price: 85000,
    originalPrice: 100000,
    imageUrl: "https://placehold.co/400x400/png?text=ESP32",
    category: "Modules",
    isNew: false,
  },
  {
    id: "4",
    name: "5V 2 Channel Relay Module",
    price: 25000,
    imageUrl: "https://placehold.co/400x400/png?text=Relay+Module",
    category: "Modules",
  },
];

const categories = [
  { name: "Arduino & Boards", icon: Cpu, href: "/categories/arduino" },
  { name: "Sensors & Modules", icon: Zap, href: "/categories/sensors" },
  { name: "Components", icon: Box, href: "/categories/components" },
  { name: "Tools & Equipment", icon: Wrench, href: "/categories/tools" },
];

export default function StorefrontHome() {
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
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Button size="lg" className="text-md h-12 px-8">
                Shop Now
              </Button>
              <Button size="lg" variant="outline" className="text-md h-12 px-8">
                View Categories
              </Button>
            </div>
          </div>
          <div className="flex-1 w-full max-w-md md:max-w-full">
            <div className="relative aspect-square md:aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-muted-foreground/20">
              <Image
                src="https://placehold.co/800x600/png?text=Electronics+Showcase"
                alt="Electronic components showcase"
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Shop by Category
          </h2>
          <Button variant="ghost" className="hidden sm:flex" asChild>
            <Link href="/categories">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {categories.map((cat, index) => (
            <Link
              key={index}
              href={cat.href}
              className="group flex flex-col items-center gap-4 p-6 rounded-2xl border bg-card hover:bg-accent hover:text-accent-foreground transition-all duration-300 hover:shadow-md"
            >
              <div className="p-4 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <cat.icon className="h-8 w-8" />
              </div>
              <span className="font-semibold text-center">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Featured Products
          </h2>
          <Button variant="ghost" className="hidden sm:flex" asChild>
            <Link href="/products">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/products">View All Products</Link>
          </Button>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className="container mx-auto px-4">
        <div className="rounded-3xl bg-primary text-primary-foreground p-8 md:p-16 text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl aspect-square rounded-full bg-black/10 blur-3xl" />
          </div>

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Never miss a deal
            </h2>
            <p className="text-primary-foreground/80 md:text-lg">
              Subscribe to our newsletter to get updates on new products,
              guides, and exclusive discounts.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex h-12 w-full rounded-md border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-2 text-sm text-primary-foreground placeholder:text-primary-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary-foreground focus:ring-offset-2 focus:ring-offset-primary disabled:cursor-not-allowed disabled:opacity-50"
                required
              />
              <Button
                type="submit"
                variant="secondary"
                className="h-12 px-8 font-semibold"
              >
                Subscribe
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
