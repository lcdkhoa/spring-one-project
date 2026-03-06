import { Loading } from "@/components/ui/loading";
import { getTranslations } from "next-intl/server";

export default async function LoadingPage() {
  const t = await getTranslations("Common");

  return (
    <div className="flex h-[70vh] w-full items-center justify-center">
      <Loading size="lg" showText text={t("loading")} />
    </div>
  );
}
