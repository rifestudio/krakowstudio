"use client";

import { useEffect, useState } from "react";

const DAY = 24 * 3600;
const KEY = "krakow:start";

/** Seconds left of a 24h build window that starts on the visitor's first visit this session. */
export function useCountdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    let start = Number(sessionStorage.getItem(KEY));
    if (!start) {
      start = Date.now();
      sessionStorage.setItem(KEY, String(start));
    }
    const tick = () => {
      const passed = (Date.now() - start) / 1000;
      setLeft(Math.max(0, DAY - passed));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return left;
}
