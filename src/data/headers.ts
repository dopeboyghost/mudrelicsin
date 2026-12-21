/**
 * Header image slots.
 *
 * To use Arjen's own photographs, drop optimised files into
 * `public/headers/` and point a slot at them, e.g.
 *   src: "/headers/home.webp",
 *   mobileSrc: "/headers/home-mobile.webp",
 * Recommended: 2400x1350 WebP (desktop) + optional 1200x1500 WebP
 * (mobile crop), quality ~80, ideally under 350 KB each.
 * Until then every slot reuses existing site imagery, so the site
 * ships looking right today. Product photography is never replaced.
 */
export type HeaderSlot = {
  src: string;
  mobileSrc?: string;
  srcSet?: string;
  alt: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  /** CSS object-position focal point, e.g. "50% 35%". */
  position?: string;
  width: number;
  height: number;
};

export const headers: Record<"home" | "archive" | "drops" | "story", HeaderSlot> = {
  home: {
    src: "/archive/found.jpg",
    alt: "Handmade relics gathered on black cloth",
    position: "50% 50%",
    width: 2400,
    height: 1350,
  },
  archive: {
    src: "/archive/chamber.jpg",
    alt: "Lighter cases and a toothed ashtray in front of a skull",
    eyebrow: "CLASSIFIED COLLECTION",
    title: "ARCHIVE",
    subtitle: "A collection of recovered objects, handmade artifacts and unusual relics.",
    position: "50% 40%",
    width: 2400,
    height: 1350,
  },
  drops: {
    src: "/archive/found.jpg",
    alt: "Handmade relics gathered on black cloth",
    eyebrow: "NEW RECOVERIES",
    title: "RECENTLY RECOVERED",
    position: "50% 60%",
    width: 2400,
    height: 1350,
  },
  story: {
    src: "/archive/chamber.jpg",
    alt: "Lighter cases and a toothed ashtray in front of a skull",
    eyebrow: "THE ARCHIVE",
    position: "50% 50%",
    width: 1600,
    height: 2000,
  },
};
