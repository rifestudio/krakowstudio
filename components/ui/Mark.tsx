import { cn } from "@/lib/utils";

interface MarkProps {
  className?: string;
  title?: string;
  /** colour of the column; diamond is always the accent */
  ink?: string;
  diamondClassName?: string;
  barClassName?: string;
}

/** The Krakow «K» — a column and a diamond, geometry from the brand SVG. */
export function Mark({ className, title, ink = "currentColor", diamondClassName, barClassName }: MarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn("block", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect className={barClassName} x="10" y="14" width="26" height="72" fill={ink} />
      <polygon className={diamondClassName} points="66,26 90,50 66,74 42,50" fill="#5865FF" />
    </svg>
  );
}
