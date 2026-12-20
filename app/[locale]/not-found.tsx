import { getLocale, getMessages } from "next-intl/server";
import { NotFoundStage } from "@/components/ui/NotFoundStage";

export default async function NotFound() {
  const locale = await getLocale();
  const m = (await getMessages({ locale })) as unknown as typeof import("@/messages/ru.json");
  return <NotFoundStage {...m.notFound} homeHref={locale === "ru" ? "/" : "/en"} />;
}
