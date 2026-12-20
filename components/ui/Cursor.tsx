"use client";

import { useEffect, useRef } from "react";

/** Diamond cursor: grows + fills on links, becomes an «Open» plate over cases. */
export function Cursor({ openLabel }: { openLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = -100,
      y = -100,
      tx = -100,
      ty = -100,
      raf = 0,
      visible = false;

    const loop = () => {
      const k = reduced ? 1 : 0.22;
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        x = tx;
        y = ty;
        visible = true;
        el.style.opacity = "1";
      }
    };
    /** Shape follows what is under the pointer; colour needs no detection (difference blend, see globals.css). */
    const sync = (t: Element | null) => {
      if (!t) return;
      const field = t.closest("input:not([type=radio]):not([type=checkbox]):not([type=submit]):not([type=button]), textarea, [contenteditable]");
      const kase = t.closest<HTMLElement>("[data-cursor='case']");
      const link = t.closest("a, button, [data-cursor='link'], [role='button'], label[data-cursor]");
      el.dataset.state = field ? "text" : kase ? "case" : link ? "link" : "";
      if (kase && labelRef.current) labelRef.current.textContent = kase.dataset.cursorLabel || openLabel;
    };
    const onOver = (e: PointerEvent) => sync(e.target as Element);
    // Scrolling moves content under a still pointer without a pointerover: re-check once per frame.
    let pending = false;
    const onScroll = () => {
      if (!visible || pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        sync(document.elementFromPoint(tx, ty));
      });
    };
    const onLeave = () => {
      el.style.opacity = "0";
      visible = false;
    };
    document.documentElement.classList.add("has-kcursor");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-kcursor");
    };
  }, [openLabel]);

  return (
    <div ref={ref} className="kcursor" style={{ opacity: 0 }} aria-hidden>
      <div className="kcursor__shape">
        <span ref={labelRef} className="kcursor__label" style={{ transform: "rotate(0deg)" }}>
          {openLabel}
        </span>
      </div>
    </div>
  );
}
