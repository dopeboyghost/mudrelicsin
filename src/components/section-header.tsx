import type { ReactNode } from "react";
import type { HeaderSlot } from "@/data/headers";

type Props = {
  slot: HeaderSlot;
  /** hero = homepage (eager, fetchpriority high); standard/compact lazy-load. */
  variant?: "hero" | "standard" | "compact";
  /** Extra overlay content (logo, CTA, counts) under title/subtitle. */
  children?: ReactNode;
  className?: string;
  headingLevel?: 1 | 2;
};

const heights = {
  hero: "min-h-[78dvh] sm:min-h-[86dvh]",
  standard: "aspect-[4/5] max-h-[34rem] w-full sm:aspect-[21/9]",
  compact: "aspect-[3/4] w-full",
} as const;

/**
 * Reusable responsive image header. Mobile gets the portrait crop
 * (mobileSrc when provided, otherwise focal-point object-position),
 * desktop the wide crop. Dark gradient keeps overlay text legible.
 * Fixed aspect/min-height + width/height attrs prevent layout shift.
 */
export function SectionHeader({ slot, variant = "standard", children, className = "", headingLevel = 2 }: Props) {
  const Title = headingLevel === 1 ? "h1" : "h2";
  const hero = variant === "hero";
  return (
    <section className={`section-header relative flex flex-col justify-end overflow-hidden ${heights[variant]} ${className}`}>
      <picture>
        {slot.mobileSrc ? <source media="(max-width: 639px)" srcSet={slot.mobileSrc} /> : null}
        <img
          src={slot.src}
          srcSet={slot.srcSet}
          sizes="100vw"
          alt={slot.alt}
          width={slot.width}
          height={slot.height}
          loading={hero ? "eager" : "lazy"}
          // React 19 supports fetchPriority; only the homepage hero is high.
          fetchPriority={hero ? "high" : "auto"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: slot.position ?? "50% 50%" }}
        />
      </picture>
      <div className="section-header-scrim absolute inset-0" aria-hidden="true" />
      <div className="relative px-4 py-8 sm:px-8 sm:py-12">
        {slot.eyebrow ? (
          <p className="font-mono text-xs tracking-[0.3em] text-gold">{slot.eyebrow}</p>
        ) : null}
        {slot.title ? (
          <Title className="mt-3 font-serif text-5xl tracking-wide text-parchment sm:text-6xl">{slot.title}</Title>
        ) : null}
        {slot.subtitle ? (
          <p className="mt-4 max-w-md text-sm leading-relaxed text-fg">{slot.subtitle}</p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
