import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import jwt from "jsonwebtoken";
import { PromotionManagementClient } from "./PromotionManagementClient";

const JWT_SECRET = process.env.JWT_SECRET;

export async function generateMetadata() {
  const t = await getTranslations("PromotionManagement");
  return { title: t("title") };
}

export default async function PromotionManagementPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    redirect("/login");
  }

  if (!JWT_SECRET) {
    redirect("/login");
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as { roleCode: string };
    if (payload.roleCode !== "admin") {
      redirect("/");
    }
  } catch {
    redirect("/login");
  }

  return <PromotionManagementClient />;
}
