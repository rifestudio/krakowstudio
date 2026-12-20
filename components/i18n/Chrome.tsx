"use client";

import type { ReactNode } from "react";
import { useCopy } from "@/components/i18n/Copy";
import { Providers } from "@/components/Providers";
import { StatusBar } from "@/components/ui/StatusBar";
import { Cursor } from "@/components/ui/Cursor";
import { Konami } from "@/components/ui/Konami";

/* Site chrome bound to the live locale: these stay mounted across a language swap and just re-render. */
export function LocaleProviders({ children }: { children: ReactNode }) {
  const { locale, m } = useCopy();
  return (
    <Providers tabAway={m.misc.tabAway} locale={locale}>
      {children}
    </Providers>
  );
}

export function LocaleStatusBar() {
  const { m } = useCopy();
  const s = m.status;
  return <StatusBar studio={s.studio} now={s.now} ready={s.ready} readyHint={s.readyHint} progressLabel={s.progress} sections={s.sections} />;
}

export function LocaleCursor() {
  return <Cursor openLabel={useCopy().m.cases.open} />;
}

export function LocaleKonami() {
  return <Konami restoreLabel={useCopy().m.misc.konamiRestore} />;
}
