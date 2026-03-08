import { getTranslations, setRequestLocale } from "next-intl/server";
import { MapPin, Phone, Mail } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Breadcrumbs } from "@/components/storefront/Breadcrumbs";

// Hardcoded contact info (same as Footer)
const CONTACT_PHONE = "+84 707 690 321";
const CONTACT_EMAIL = "smlabvn@gmail.com";
const MAP_QUERY = "S102+Vinhomes+Grand+Park,+Ho+Chi+Minh+City";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contact");
  const tFooter = await getTranslations("Footer");
  const tHeader = await getTranslations("Header");

  return (
    <div className="container mx-auto px-4 py-8 md:px-8">
      <Breadcrumbs
        items={[
          { label: tHeader("home"), href: "/" },
          { label: tHeader("contact"), href: "/contact" },
        ]}
      />

      <div className="max-w-2xl mx-auto mt-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {t("pageTitle")}
          </h1>
          <p className="text-muted-foreground">{t("description")}</p>
        </div>

        <Card className="rounded-2xl border border-border shadow-sm bg-card text-card-foreground overflow-hidden">
          <CardContent className="space-y-6 pt-0">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <MapPin className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {t("addressLabel")}
                </p>
                <a
                  href={`https://maps.google.com/?q=${MAP_QUERY}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground hover:text-primary transition-colors text-sm leading-relaxed block"
                >
                  {tFooter("address")}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Phone className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {t("phoneLabel")}
                </p>
                <a
                  href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`}
                  className="text-foreground hover:text-primary transition-colors text-sm"
                >
                  {CONTACT_PHONE}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Mail className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {t("emailLabel")}
                </p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-foreground hover:text-primary transition-colors text-sm"
                >
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
