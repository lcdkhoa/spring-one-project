import Link from "next/link";
import { Youtube, MapPin, Phone, Mail, FacebookIcon } from "lucide-react";
import { useTranslations } from "next-intl";

const TiktokIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

export function Footer() {
  const t = useTranslations("Footer");
  const c = useTranslations("Common");

  return (
    <footer className="bg-muted text-muted-foreground border-t">
      <div className="container mx-auto px-4 py-12 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About Section */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-foreground">
              {t("aboutTitle")}
            </h3>
            <p className="text-sm">{t("aboutDescription")}</p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-foreground font-semibold">{t("quickLinks")}</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/products"
                  className="hover:text-primary transition-colors"
                >
                  {c("products")}
                </Link>
              </li>
              <li>
                <Link
                  href="/articles"
                  className="hover:text-primary transition-colors"
                >
                  {c("articles")}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-primary transition-colors"
                >
                  {c("aboutUs")}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-primary transition-colors"
                >
                  {c("contact")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-4">
            <h4 className="text-foreground font-semibold">
              {t("customerService")}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/shipping"
                  className="hover:text-primary transition-colors"
                >
                  {t("shippingPolicy")}
                </Link>
              </li>
              <li>
                <Link
                  href="/returns"
                  className="hover:text-primary transition-colors"
                >
                  {t("returnsRefunds")}
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="hover:text-primary transition-colors"
                >
                  {t("faq")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-primary transition-colors"
                >
                  {t("termsOfService")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="text-foreground font-semibold">{t("contactUs")}</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <a
                  href="https://maps.google.com/?q=S102+Vinhomes+Grand+Park,+Ho+Chi+Minh+City"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  {t("address")}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <a
                  href="tel:+84707690321"
                  className="hover:text-primary transition-colors"
                >
                  +84 707 690 321
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <a
                  href="mailto:smlabvn@gmail.com"
                  className="hover:text-primary transition-colors"
                >
                  smlabvn@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} SM-LAB. {t("allRightsReserved")}
          </p>
          <div className="flex space-x-4">
            <Link
              href="https://www.facebook.com/congnghestem2024/"
              className="text-muted-foreground hover:text-primary transition-colors"
            >
              <span className="sr-only">{c("facebook")}</span>
              <FacebookIcon className="h-5 w-5" />
            </Link>
            <Link
              href="https://www.youtube.com/@congnghestem-nhn"
              className="text-muted-foreground hover:text-primary transition-colors"
            >
              <span className="sr-only">{c("youtube")}</span>
              <Youtube className="h-5 w-5" />
            </Link>
            <Link
              href="https://www.tiktok.com/@congnghestem"
              className="text-muted-foreground hover:text-primary transition-colors"
            >
              <span className="sr-only">{c("tiktok")}</span>
              <TiktokIcon className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
