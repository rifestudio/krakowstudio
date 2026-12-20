"use client";

import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { Services } from "@/components/sections/Services";
import { Story } from "@/components/sections/Story";
import { Cases } from "@/components/sections/Cases";
import { Pricing } from "@/components/sections/Pricing";
import { Process } from "@/components/sections/Process";
import { Manifesto } from "@/components/sections/Manifesto";
import { ContactForm } from "@/components/sections/ContactForm";
import { Faq } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";
import { useCopy, homePath, other } from "@/components/i18n/Copy";

/**
 * The home page body, rendered from the client-side copy so the language can be swapped in place.
 * Text-only sections are keyed by locale: on a swap they remount, so every GSAP split / pin / scrub
 * re-initialises cleanly against the new text. Hero and Story hold the live 3D views and are NOT keyed:
 * recreating their scenes would recompile shaders; they update their text in place instead.
 */
export function HomeSections() {
  const { locale, m } = useCopy();
  const home = homePath(locale);
  return (
    <div data-page="home" className="contents">
      <main id="main" className="relative">
        <Hero copy={m.hero} />
        <Marquee key={`marquee-${locale}`} items={m.marquee} />
        <Services key={`services-${locale}`} copy={m.services} />
        <Story copy={m.story} />
        <Cases key={`cases-${locale}`} copy={m.cases} />
        <Pricing key={`pricing-${locale}`} copy={m.pricing} />
        <Process key={`process-${locale}`} copy={m.process} />
        <Manifesto key={`manifesto-${locale}`} copy={m.manifesto} />
        <ContactForm key={`contactform-${locale}`} copy={{ ...m.form, telegram: m.nav.telegram }} locale={locale} />
        <Faq key={`faq-${locale}`} copy={m.faq} />
        <FinalCta key={`finalcta-${locale}`} copy={{ ...m.cta, telegram: m.nav.telegram }} />
      </main>
      <Footer
        key={`footer-${locale}`}
        copy={{
          ...m.footer,
          nav: [
            { href: `${home}#services`, label: m.nav.services },
            { href: `${home}#cases`, label: m.nav.cases },
            { href: `${home}#pricing`, label: m.nav.pricing },
            { href: `${home}#contact`, label: m.nav.contact },
          ],
          langHref: homePath(other(locale)),
          langLabel: m.nav.langLabel,
          switchLang: m.nav.switchLang,
        }}
      />
    </div>
  );
}
