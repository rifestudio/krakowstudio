import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const TELEGRAM_HANDLE = "metanomiya";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://krakow.work";

/** Telegram Business preset links: each opens the chat with a ready-made message in the page's language. */
export const TELEGRAM_PRESETS = {
  ru: { project: "https://t.me/m/sCIyPVIbNDI0", landing: "https://t.me/m/J4TM3RWPYTE0" },
  en: { project: "https://t.me/m/UNU-WcKvOGE0", landing: "https://t.me/m/IGDPih84NzM8" },
} as const;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

/** Format seconds as HH:MM:SS */
export function hms(total: number) {
  const s = Math.max(0, Math.floor(total));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, "0")).join(":");
}
