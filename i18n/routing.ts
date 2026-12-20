import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ru", "en"],
  defaultLocale: "ru",
  localePrefix: "as-needed",
  // The audience is mostly Russian-speaking, often on English-language systems: never auto-redirect «/» to /en.
  localeDetection: false,
  // hreflang is emitted once, in <head> via generateMetadata (absolute SITE_URL), not again as a Link header with the request host.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
