import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex items-center text-sm mb-6", className)}
    >
      <ol className="flex items-center gap-2">
        <li>
          <Link
            href="/"
            className="text-gray-500 hover:text-[#186BA3] transition-colors flex items-center"
          >
            <Home className="w-4 h-4" />
          </Link>
        </li>

        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-2">
            <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
            {item.href ? (
              <Link
                href={item.href}
                className="text-gray-500 hover:text-[#186BA3] transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-[#186BA3] truncate">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
