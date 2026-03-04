import Image from "next/image";
import { Search, ShoppingCart, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export function Header() {
  const t = useTranslations("Header");

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        {/* Logo Section */}
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center space-x-2">
            <Image
              src="/logo_smlab.png"
              alt="SMLAB Logo"
              width={160}
              height={40}
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>
        </div>

        {/* Search Bar - hidden on mobile */}
        <div className="hidden md:flex flex-1 items-center justify-center max-w-md mx-6">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder={t("searchPlaceholder")}
              className="w-full bg-muted/50 pl-8 md:w-[300px] lg:w-[400px]"
            />
          </div>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="md:hidden">
            <Search className="h-5 w-5" />
            <span className="sr-only">{t("search")}</span>
          </Button>

          <LanguageSwitcher />

          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              <span className="sr-only">{t("cart")}</span>
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                0
              </span>
            </Button>
          </Link>

          <Link href="/login">
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
              <span className="sr-only">{t("login")}</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="border-t hidden md:block">
        <div className="container mx-auto flex h-10 items-center px-4 md:px-8 space-x-6 text-sm font-medium text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">
            {t("home")}
          </Link>
          <Link
            href="/products"
            className="hover:text-foreground transition-colors"
          >
            {t("products")}
          </Link>
          <Link
            href="/categories"
            className="hover:text-foreground transition-colors"
          >
            {t("categories")}
          </Link>
          <Link
            href="/about"
            className="hover:text-foreground transition-colors"
          >
            {t("aboutUs")}
          </Link>
          <Link
            href="/contact"
            className="hover:text-foreground transition-colors"
          >
            {t("contact")}
          </Link>
        </div>
      </nav>
    </header>
  );
}
