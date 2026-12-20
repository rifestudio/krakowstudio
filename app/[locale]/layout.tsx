import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Geologica, Onest, JetBrains_Mono } from "next/font/google";
import { hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { GridBackground } from "@/components/ui/GridBackground";
import { Preloader } from "@/components/ui/Preloader";
import { Nav } from "@/components/ui/Nav";
import { CopyProvider } from "@/components/i18n/Copy";
import { Metrika } from "@/components/analytics/Metrika";
import { LocaleProviders, LocaleStatusBar, LocaleCursor, LocaleKonami } from "@/components/i18n/Chrome";
import { SceneLoader } from "@/components/canvas/SceneLoader";
import { SITE_URL } from "@/lib/utils";
import "../globals.css";

const geologica = Geologica({ subsets: ["latin", "cyrillic"], variable: "--font-geologica", display: "swap" });
const onest = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-onest", display: "swap" });
const jbm = JetBrains_Mono({ subsets: ["latin", "cyrillic"], variable: "--font-jbm", display: "swap" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#F2F1EC",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const path = locale === routing.defaultLocale ? "/" : `/${locale}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: t("title"),
    description: t("description"),
    applicationName: "Krakow Studio",
    alternates: {
      canonical: path,
      languages: { ru: "/", en: "/en", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      url: path,
      siteName: "Krakow Studio",
      title: t("title"),
      description: t("description"),
      locale: locale === "ru" ? "ru_RU" : "en_US",
    },
    twitter: { card: "summary_large_image", title: t("title"), description: t("description") },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const m = (await getMessages({ locale })) as unknown as typeof import("@/messages/ru.json");

  return (
    <html lang={locale} className={`${geologica.variable} ${onest.variable} ${jbm.variable}`}>
      <body>
        <noscript>
          <style>{".preloader{display:none}"}</style>
        </noscript>
        <CopyProvider locale={locale} messages={m}>
          <LocaleProviders>
            <GridBackground />
            <Preloader />
            <Nav />
            {children}
            <LocaleStatusBar />
            <LocaleCursor />
            <LocaleKonami />
            <SceneLoader />
            <div className="grain" aria-hidden />
            <Metrika />
          </LocaleProviders>
        </CopyProvider>
      </body>
    </html>
  );
}
