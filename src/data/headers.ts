/**
 * Header image slots.
 *
 * To use Arjen's own photographs, drop optimised files into
 * `public/headers/` and point a slot at them, e.g.
 *   src: "/headers/home.svg",
 *   mobileSrc: "/headers/home-mobile.svg",
 * Recommended: 2400x1350 WebP (desktop) + optional 1200x1500 WebP
 * (mobile crop), quality ~80, ideally under 350 KB each.
 * Current slots use Arjen's 2026-12-21 banner photographs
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
    src: "/headers/home.svg",
    mobileSrc: "/headers/home-mobile.svg",
    alt: "Handmade lighter shells and clay sculptures on the MUD RELICS banner",
    position: "50% 45%",
    width: 1206,
    height: 678,
  },
  archive: {
    src: "/headers/archive.svg",
    mobileSrc: "/headers/archive-mobile.svg",
    alt: "Full spread of MUD RELICS artifacts across the branded banner",
    eyebrow: "CLASSIFIED COLLECTION",
    title: "ARCHIVE",
    subtitle: "A collection of recovered objects, handmade artifacts and unusual relics.",
    position: "50% 40%",
    width: 1206,
    height: 678,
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
    src: "/headers/story.svg",
    mobileSrc: "/headers/story-mobile.svg",
    alt: "Every MUD RELICS artifact laid out on the pink and purple banner",
    eyebrow: "THE ARCHIVE",
    position: "50% 50%",
    width: 1206,
    height: 678,
  },
};
