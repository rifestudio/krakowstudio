"use client";

import { useRef, useState } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { ButtonLink } from "@/components/ui/Button";

interface Props {
  code: string;
  title: string;
  text: string;
  keyboard: string;
  home: string;
  homeHref: string;
}

/** The diamond has fallen out of the logo. Drag it back to unlock the way home. */
export function NotFoundStage({ code, title, text, keyboard, home, homeHref }: Props) {
  const slot = useRef<HTMLDivElement>(null);
  const dia = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(12);
  const [placed, setPlaced] = useState(false);

  const snap = () => {
    const s = slot.current!.getBoundingClientRect();
    const d = dia.current!.getBoundingClientRect();
    setPlaced(true);
    const spring = { type: "spring", stiffness: 260, damping: 14 } as const;
    animate(x, x.get() + s.left + s.width / 2 - (d.left + d.width / 2), spring);
    animate(y, y.get() + s.top + s.height / 2 - (d.top + d.height / 2), spring);
    animate(rotate, 45, spring);
  };

  const onEnd = () => {
    const s = slot.current!.getBoundingClientRect();
    const d = dia.current!.getBoundingClientRect();
    const dist = Math.hypot(s.left + s.width / 2 - (d.left + d.width / 2), s.top + s.height / 2 - (d.top + d.height / 2));
    if (dist < 110) snap();
  };

  return (
    <main id="main" className="relative flex min-h-[100svh] flex-col overflow-hidden pt-[calc(var(--nav-h)+48px)]">
      <div className="container-site grid flex-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="mono text-[13px] text-ash-ink">{code}</p>
          <h1 className="mt-4 text-[clamp(44px,6vw,96px)]">{title}</h1>
          <p className="mt-6 max-w-[40ch] text-[19px] text-ash-ink">{text}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            {placed ? (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <ButtonLink href={homeHref} magnetic>
                  {home}
                </ButtonLink>
              </motion.div>
            ) : (
              <button type="button" onClick={snap} className="kbtn kbtn--ghost">
                <span className="kbtn__fill" aria-hidden />
                <span className="kbtn__mark" aria-hidden />
                <span className="kbtn__label">{keyboard}</span>
              </button>
            )}
          </div>
        </div>
        <div className="relative flex items-center justify-center md:col-span-6">
          <div className="relative h-[260px] w-[260px]">
            <div className="absolute left-[10%] top-[14%] h-[72%] w-[26%] bg-ink" />
            <div ref={slot} className="absolute left-[49%] top-[33%] h-[34%] w-[34%] rotate-45 border-2 border-dashed border-ink/30" />
          </div>
        </div>
      </div>
      <motion.div
        ref={dia}
        drag={!placed}
        dragMomentum={false}
        onDragEnd={onEnd}
        whileDrag={{ scale: 1.08, cursor: "grabbing" }}
        className="absolute bottom-[calc(var(--status-h)+24px)] left-[18%] z-10 h-[88px] w-[88px] cursor-grab touch-none bg-accent md:left-[62%]"
        style={{ x, y, rotate }}
        data-dia
        aria-hidden
      />
    </main>
  );
}
