import { getMessages, setRequestLocale } from "next-intl/server";
import { SITE_URL, TELEGRAM_PRESETS } from "@/lib/utils";
import { HomeSections } from "@/components/i18n/HomeSections";

type Messages = typeof import("@/messages/ru.json");

function jsonLd(m: Messages, locale: string) {
  const url = locale === "ru" ? SITE_URL : `${SITE_URL}/en`;
  const tg = TELEGRAM_PRESETS[locale === "en" ? "en" : "ru"];
  const strip = (s: string) => s.replace(/\s*\[[^\]]+\]\.?/g, "").trim();
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Krakow Studio",
      url,
      logo: `${SITE_URL}/icon.svg`,
      slogan: m.footer.motto,
      contactPoint: { "@type": "ContactPoint", contactType: "sales", url: tg.project, availableLanguage: ["ru", "en"] },
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: m.services.landing.title,
      description: m.services.landing.desc,
      provider: { "@type": "Organization", name: "Krakow Studio", url },
      serviceType: "Web design and development",
      offers: {
        "@type": "Offer",
        price: "139",
        priceCurrency: "USD",
        description: m.services.landing.includes.join(", "),
        url: tg.landing,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: m.faq.items
        .filter((it) => strip(it.a).length > 0)
        .map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: strip(it.a) } })),
    },
  ];
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const m = (await getMessages({ locale })) as unknown as Messages;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(m, locale)) }} />
      <HomeSections />
    </>
  );
}
