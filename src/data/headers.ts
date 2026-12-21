/**
 * Header image slots.
 *
 * To use Arjen's own photographs, drop optimised files into
 * `public/headers/` and point a slot at them, e.g.
 *   src: "/headers/home.svg",
 *   mobileSrc: "/headers/home-mobile.svg",
 * Recommended: 2400x1350 WebP (desktop) + optional 1200x1500 WebP
 * (mobile crop), quality ~80, ideally under 350 KB each.
 * Home/archive/story use the pre-PR#12 black-cloth photos (public/archive/found.jpg + chamber.jpg) — Arjen preferred the old pictures; banner photos remain in public/headers/ and fill the drops slot. Slots previously used Arjen's 2026-12-21 banner photographs
 * (public/headers/*.svg (WebP embedded; swap to plain .webp files anytime and update extensions here)). Product photography is never replaced.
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
    position: "50% 45%",
    width: 1280,
    height: 720,
  },
  archive: {
    src: "/archive/chamber.jpg",
    alt: "Lighter cases and a toothed ashtray in front of a skull",
    eyebrow: "CLASSIFIED COLLECTION",
    title: "ARCHIVE",
    subtitle: "A collection of recovered objects, handmade artifacts and unusual relics.",
    position: "50% 35%",
    width: 1200,
    height: 2133,
  },
  drops: {
    src: "/headers/drops.svg",
    mobileSrc: "/headers/drops-mobile.svg",
    alt: "Top-down spread of handmade relics on the MUD RELICS banner",
    eyebrow: "NEW RECOVERIES",
    title: "RECENTLY RECOVERED",
    position: "50% 60%",
    width: 1206,
    height: 678,
  },
  story: {
    src: "/archive/chamber.jpg",
    alt: "Lighter cases and a toothed ashtray in front of a skull",
    eyebrow: "THE ARCHIVE",
    position: "50% 50%",
    width: 1200,
    height: 2133,
  },
};
