import { cva, type VariantProps } from "class-variance-authority";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Magnetic } from "@/components/motion/Magnetic";

const button = cva("kbtn", {
  variants: {
    variant: { primary: "", ghost: "kbtn--ghost", light: "kbtn--light" },
    size: { md: "", sm: "kbtn--sm" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

type Common = VariantProps<typeof button> & { children: ReactNode; className?: string; magnetic?: boolean };

function Inner({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="kbtn__fill" aria-hidden />
      <span className="kbtn__mark" aria-hidden />
      <span className="kbtn__label">{children}</span>
    </>
  );
}

export function ButtonLink({ variant, size, className, children, magnetic, ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const el = (
    <a className={cn(button({ variant, size }), className)} data-cursor="link" {...rest}>
      <Inner>{children}</Inner>
    </a>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}

export function Button({ variant, size, className, children, magnetic, ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  const el = (
    <button className={cn(button({ variant, size }), className)} data-cursor="link" {...rest}>
      <Inner>{children}</Inner>
    </button>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
