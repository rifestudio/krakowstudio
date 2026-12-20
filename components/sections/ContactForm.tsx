"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { leadSchema, PROJECT_TYPES, type Lead } from "@/lib/lead";
import { Eyebrow } from "@/components/motion/Eyebrow";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Txt } from "@/components/ui/Txt";
import { cn } from "@/lib/utils";
import { useTelegram } from "@/components/i18n/Copy";
import { ym } from "@/components/analytics/Metrika";

export interface FormCopy {
  eyebrow: string;
  title: string;
  lead: string;
  typeLabel: string;
  types: string[];
  contactLabel: string;
  contactPlaceholder: string;
  descLabel: string;
  descPlaceholder: string;
  submit: string;
  sending: string;
  success: string;
  again: string;
  fast: string;
  fastText: string;
  response: string;
  errors: { type: string; contact: string; desc: string; server: string };
  telegram: string;
}

/** Webvisor: don't record what visitors type into the form (contact and task description). */
const YM_PRIVATE = "ym-hide-content ym-disable-keys";

/** After a successful send the diamond flies into the column and the mark assembles. */
function Assemble() {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28 overflow-visible" aria-hidden>
      <motion.rect
        x="10"
        y="14"
        width="26"
        height="72"
        fill="#0D0D0F"
        initial={reduced ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        style={{ originY: 1, transformBox: "fill-box" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.polygon
        points="66,26 90,50 66,74 42,50"
        fill="#5865FF"
        initial={reduced ? false : { x: 160, y: -120, rotate: -180, scale: 0.4 }}
        animate={{ x: 0, y: 0, rotate: 0, scale: 1 }}
        style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }}
        transition={{ type: "spring", stiffness: 160, damping: 13, delay: 0.25 }}
      />
    </svg>
  );
}

export function ContactForm({ copy, locale }: { copy: FormCopy; locale: "ru" | "en" }) {
  const tg = useTelegram();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<Lead>({ resolver: zodResolver(leadSchema), defaultValues: { contact: "", desc: "", company: "", locale } });
  const type = useWatch({ control, name: "type" });

  const onSubmit = async (data: Lead) => {
    setState("sending");
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(String(res.status));
      ym("reachGoal", "lead_form", { type: data.type });
      setState("done");
    } catch {
      setState("error");
    }
  };

  const field =
    "w-full border-0 border-b border-ink/25 bg-transparent px-0 py-3 text-[18px] outline-none transition-colors placeholder:text-ash-ink/70 focus:border-accent";

  return (
    <section id="contact" data-section="contact" className="relative py-[clamp(96px,14vw,180px)]" aria-labelledby="contact-title">
      <div className="container-site grid gap-14 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-5">
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2 id="contact-title" className="mt-4 text-[clamp(40px,5.4vw,84px)]">
            {copy.title}
          </h2>
          <p className="mt-5 max-w-[36ch] text-ash-ink">{copy.lead}</p>

          <div className="on-dark mt-10 p-6 md:max-w-[420px]">
            <p className="eyebrow">{copy.fast}</p>
            <p className="font-display mt-3 text-[24px] font-bold tracking-[-0.02em]">{copy.fastText}</p>
            <div className="mt-6">
              <ButtonLink href={tg.project} target="_blank" rel="noopener" magnetic>
                {copy.telegram}
              </ButtonLink>
            </div>
            <p className="mono mt-6 text-[12px] text-ash">
              <Txt>{copy.response}</Txt>
            </p>
          </div>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          <AnimatePresence mode="wait" initial={false}>
            {state === "done" ? (
              <motion.div
                key="done"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[420px] flex-col items-start justify-center gap-8 border border-line p-8"
                role="status"
              >
                <Assemble />
                <p className="font-display text-[clamp(28px,3vw,40px)] font-extrabold leading-[1.05] tracking-[-0.03em]">{copy.success}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    reset({ contact: "", desc: "", company: "", locale });
                    setState("idle");
                  }}
                >
                  {copy.again}
                </Button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="grid gap-10"
              >
                <fieldset>
                  <legend className="eyebrow mb-4">{copy.typeLabel}</legend>
                  <div className="flex flex-wrap gap-2">
                    {PROJECT_TYPES.map((v, i) => (
                      <label
                        key={v}
                        data-cursor="link"
                        className={cn(
                          "relative inline-flex h-11 cursor-pointer select-none items-center gap-2 border px-4 text-[15px] font-medium transition-colors duration-200",
                          type === v ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink",
                        )}
                      >
                        <input type="radio" value={v} className="sr-only" {...register("type")} />
                        <span
                          className={cn(
                            "h-[7px] w-[7px] bg-accent transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                            type === v ? "rotate-90 scale-100" : "rotate-45 scale-0",
                          )}
                          aria-hidden
                        />
                        {copy.types[i]}
                      </label>
                    ))}
                  </div>
                  {errors.type && <p className="mt-3 text-[14px] text-[#C2361B]">{copy.errors.type}</p>}
                </fieldset>

                <div>
                  <label htmlFor="contact" className="eyebrow">
                    {copy.contactLabel}
                  </label>
                  <input
                    id="contact"
                    autoComplete="username"
                    placeholder={copy.contactPlaceholder}
                    className={cn(field, YM_PRIVATE)}
                    aria-invalid={!!errors.contact}
                    aria-describedby={errors.contact ? "contact-err" : undefined}
                    {...register("contact")}
                  />
                  {errors.contact && (
                    <p id="contact-err" className="mt-2 text-[14px] text-[#C2361B]">
                      {copy.errors.contact}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="desc" className="eyebrow">
                    {copy.descLabel}
                  </label>
                  <textarea
                    id="desc"
                    rows={4}
                    placeholder={copy.descPlaceholder}
                    className={cn(field, "resize-none", YM_PRIVATE)}
                    aria-invalid={!!errors.desc}
                    aria-describedby={errors.desc ? "desc-err" : undefined}
                    {...register("desc")}
                  />
                  {errors.desc && (
                    <p id="desc-err" className="mt-2 text-[14px] text-[#C2361B]">
                      {copy.errors.desc}
                    </p>
                  )}
                </div>

                <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden {...register("company")} />

                <div className="flex flex-wrap items-center gap-5">
                  <Button type="submit" disabled={state === "sending"} magnetic>
                    {state === "sending" ? copy.sending : copy.submit}
                  </Button>
                  {state === "error" && (
                    <p className="text-[14px] text-[#C2361B]" role="alert">
                      {copy.errors.server}
                    </p>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
