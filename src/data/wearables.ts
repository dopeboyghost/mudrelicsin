export type WearablePendant = {
  number: string;
  name: string;
  series: "001" | "002";
  size: "S" | "M" | "L" | "Fixed";
  price: number;
  image: string;
};

export const wearablePendants: WearablePendant[] = [
  { number: "PENDANT //001", name: "The Drifter", series: "001", size: "M", price: 299, image: "/relics/wearables/the-drifter-img-3021.webp" },
  { number: "PENDANT //002", name: "Seahorse Totem", series: "001", size: "M", price: 299, image: "/relics/wearables/seahorse-totem-img-3029.webp" },
  { number: "PENDANT //003", name: "Skull Heart", series: "001", size: "M", price: 299, image: "/relics/wearables/skull-heart-img-3042.webp" },
  { number: "PENDANT //004", name: "Shell Echo", series: "001", size: "S", price: 249, image: "/relics/wearables/shell-echo-img-3023.webp" },
  { number: "PENDANT //005", name: "Ghost", series: "001", size: "L", price: 349, image: "/relics/wearables/ghost-img-3036.webp" },
  { number: "PENDANT //006", name: "Vortex Flower", series: "001", size: "M", price: 299, image: "/relics/wearables/vortex-flower-img-3027.webp" },
  { number: "PENDANT //007", name: "Spiral Seed", series: "001", size: "S", price: 249, image: "/relics/wearables/spiral-seed-img-3034.webp" },
  { number: "PENDANT //008", name: "Gengar", series: "002", size: "Fixed", price: 333, image: "/relics/wearables/gengar-img-3080.webp" },
  { number: "PENDANT //009", name: "Void Seed", series: "002", size: "M", price: 299, image: "/relics/wearables/void-seed-img-3093.webp" },
  { number: "PENDANT //010", name: "Ashbird", series: "002", size: "M", price: 299, image: "/relics/wearables/ashbird-img-3087.webp" },
  { number: "PENDANT //011", name: "Twin Watcher", series: "002", size: "L", price: 349, image: "/relics/wearables/twin-watcher-img-3084.webp" },
];
