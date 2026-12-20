import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const alt = "Krakow Studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const font = (f: string) => readFile(join(process.cwd(), "node_modules/@fontsource/geologica/files", f));

export default async function OG({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const [lat800, cyr800, lat400, cyr400] = await Promise.all([
    font("geologica-latin-800-normal.woff"),
    font("geologica-cyrillic-800-normal.woff"),
    font("geologica-latin-400-normal.woff"),
    font("geologica-cyrillic-400-normal.woff"),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F2F1EC", color: "#0D0D0F", fontFamily: "Geologica", position: "relative" }}>
        {Array.from({ length: 13 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: 60 + i * 90, width: 1, background: "rgba(13,13,15,0.06)" }} />
        ))}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 70px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>
            <svg width="48" height="48" viewBox="0 0 100 100">
              <rect x="10" y="14" width="26" height="72" fill="#0D0D0F" />
              <polygon points="66,26 90,50 66,74 42,50" fill="#5865FF" />
            </svg>
            Krakow Studio
          </div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
            <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 0.95, letterSpacing: -3 }}>{t("ogOffer")}</div>
            <div style={{ marginTop: 28, fontSize: 28, fontWeight: 400, color: "#63636B" }}>{t("ogSub")}</div>
          </div>
        </div>
        <div style={{ position: "absolute", right: 250, top: 150, width: 120, height: 330, background: "#0D0D0F" }} />
        <div style={{ position: "absolute", right: 30, top: 235, width: 160, height: 160, background: "#5865FF", transform: "rotate(45deg)" }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geologica", data: lat800, weight: 800 },
        { name: "Geologica", data: cyr800, weight: 800 },
        { name: "Geologica", data: lat400, weight: 400 },
        { name: "Geologica", data: cyr400, weight: 400 },
      ],
    },
  );
}
