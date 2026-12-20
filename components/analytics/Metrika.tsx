"use client";

import { useEffect } from "react";
import Script from "next/script";

/** Yandex.Metrika counter. Set NEXT_PUBLIC_YM_ID="" to turn it off (e.g. on a staging domain). */
export const YM_ID = process.env.NEXT_PUBLIC_YM_ID ?? "115230192";

type Ym = (id: number, method: string, ...args: unknown[]) => void;

/** Safe call into the counter: a no-op until the tag has loaded, or when it is disabled/blocked. */
export function ym(method: string, ...args: unknown[]) {
  const fn = (window as unknown as { ym?: Ym }).ym;
  if (YM_ID && fn) fn(Number(YM_ID), method, ...args);
}

export function Metrika() {
  // Goal: any click to Telegram (nav, hero, pricing rows, footer…) — one delegated listener.
  useEffect(() => {
    if (!YM_ID) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href^="https://t.me/"]');
      if (a) ym("reachGoal", "telegram_click");
    };
    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  if (!YM_ID) return null;
  return (
    <>
      {/* Official snippet, loaded in browser idle time after the page has finished loading
          so the counter never competes with the first screen. */}
      <Script id="yandex-metrika" strategy="lazyOnload">
        {`(function(m,e,t,r,i,k,a){
    m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
    m[i].l=1*new Date();
    for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
    k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=${YM_ID}', 'ym');
ym(${YM_ID}, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});`}
      </Script>
      <noscript>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://mc.yandex.ru/watch/${YM_ID}`} style={{ position: "absolute", left: "-9999px" }} alt="" />
        </div>
      </noscript>
    </>
  );
}
