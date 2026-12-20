"use client";

import { useRef } from "react";
import { gsap, useGSAP, SCRAMBLE_CHARS } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/** Mono caps label that scrambles in with ◆▮/_ glyphs when it enters the viewport. */
export function Eyebrow({ children, className, as: Tag = "p" }: { children: string; className?: string; as?: "p" | "span" }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to(el, {
        duration: 0.9,
        ease: "none",
        scrambleText: { text: children, chars: SCRAMBLE_CHARS, speed: 0.6, revealDelay: 0.1 },
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    },
    { scope: ref, dependencies: [children], revertOnUpdate: true },
  );
  return (
    // keyed by text: ScrambleText rewrites the node, so new copy gets a fresh element
    <Tag key={children} ref={ref as React.RefObject<HTMLParagraphElement>} className={cn("eyebrow", className)}>
      {children}
    </Tag>
  );
}
