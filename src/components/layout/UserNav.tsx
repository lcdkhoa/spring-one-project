"use client";

import { useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User, LogOut, Package, Loader2, ShoppingBag, ClipboardList, BookOpen, Tag } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { toast } from "sonner";
import { fetchApi } from "@/lib/api";
import { getImageUrl } from "@/lib/format";
import { useTranslations } from "next-intl";

export function UserNav() {
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const router = useRouter();
  const t = useTranslations("UserNav");
  const h = useTranslations("Header");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await fetchApi("/api/users/logout", { method: "POST" });
      clearAuth();
      toast.info(t("logoutSuccess"));
      router.push("/login");
      router.refresh();
    } catch {
      toast.error(t("logoutError"));
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Extract initials for the Avatar fallback image
  const initials = user?.firstName
    ? user.firstName.charAt(0).toUpperCase()
    : user?.username?.charAt(0).toUpperCase() || "U";

  // Fallback if not authenticated - return the standard Login button
  if (!isAuthenticated || !user) {
    return (
      <Link href="/login">
        <Button variant="ghost" size="icon">
          <User className="h-5 w-5" />
          <span className="sr-only">{h("login")}</span>
        </Button>
      </Link>
    );
  }

  const isAdmin = user.roleCode === "admin";

  // Render Dropdown menu when authenticated
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage
              src={user.avatarUrl ? getImageUrl(user.avatarUrl, { width: 80 }) : ""}
              alt={user.username}
            />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.username}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link
            href="/profile"
            className="w-full flex items-center text-muted-foreground"
          >
            <User className="mr-2 h-4 w-4" />
            <span>{t("profile")}</span>
          </Link>
        </DropdownMenuItem>
        {!isAdmin && (
          <DropdownMenuItem asChild className="cursor-pointer">
            <Link
              href="/orders"
              className="w-full flex items-center text-muted-foreground"
            >
              <ShoppingBag className="mr-2 h-4 w-4" />
              <span>{t("myOrders")}</span>
            </Link>
          </DropdownMenuItem>
        )}
        {isAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link
                href="/products/management"
                className="w-full flex items-center text-muted-foreground"
              >
                <Package className="mr-2 h-4 w-4" />
                <span>{t("productManagement")}</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link
                href="/orders/management"
                className="w-full flex items-center text-muted-foreground"
              >
                <ClipboardList className="mr-2 h-4 w-4" />
                <span>{t("orderManagement")}</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link
                href="/articles/management"
                className="w-full flex items-center text-muted-foreground"
              >
                <BookOpen className="mr-2 h-4 w-4" />
                <span>{t("articleManagement")}</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link
                href="/promotions/management"
                className="w-full flex items-center text-muted-foreground"
              >
                <Tag className="mr-2 h-4 w-4" />
                <span>{t("promotionManagement")}</span>
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="cursor-pointer text-red-600 focus:text-red-500"
        >
          {isLoggingOut ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="mr-2 h-4 w-4" />
          )}
          <span>{t("logout")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
