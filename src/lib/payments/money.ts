import { createHash, timingSafeEqual } from "node:crypto";
import { relicById, type Relic } from "../../data/catalog.ts";

export type Line = {
  id: string;
  name: string;
  number: string;
  image: string;
  quantity: 1;
  pricePaise: number;
};

export type Quote = {
  lines: Line[];
  subtotalPaise: number;
  shippingPaise: number;
  taxPaise: number;
  amountPaise: number;
  currency: "INR";
};

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function tokensMatch(presented: string, storedHash: string) {
  try {
    const a = Buffer.from(hashToken(presented), "hex");
    const b = Buffer.from(storedHash, "hex");
    if (a.length !== b.length || a.length === 0) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function paiseFromRupees(rupees: number) {
  return Math.round(rupees * 100);
}

export function totals(subtotalPaise: number, shippingPaise: number, taxBps: number) {
  const taxPaise = Math.round(((subtotalPaise + shippingPaise) * taxBps) / 10000);
  return {
    subtotalPaise,
    shippingPaise,
    taxPaise,
    amountPaise: subtotalPaise + shippingPaise + taxPaise,
    currency: "INR" as const,
  };
}

export const DEFAULT_SHIPPING_INR = 99;
export const DEFAULT_FREE_SHIPPING_THRESHOLD_INR = 1499;
// Year-end promo: free shipping on every order through this date (IST).
// Override or kill via FREE_SHIPPING_UNTIL env ("off" disables, or a
// YYYY-MM-DD date). After it passes, flat/threshold policy resumes alone.
export const DEFAULT_FREE_SHIPPING_UNTIL = "2026-12-31";

export function istDateString(now: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function freeShippingActive(now: Date, freeShippingUntil: string | null = DEFAULT_FREE_SHIPPING_UNTIL) {
  return freeShippingUntil !== null && istDateString(now) <= freeShippingUntil;
}

export function shippingFor(subtotalPaise: number, flatShippingPaise: number, freeShippingThresholdPaise: number, now: Date = new Date(), freeShippingUntil: string | null = DEFAULT_FREE_SHIPPING_UNTIL) {
  if (freeShippingActive(now, freeShippingUntil)) return 0;
  return freeShippingThresholdPaise > 0 && subtotalPaise >= freeShippingThresholdPaise ? 0 : flatShippingPaise;
}

export function quoteRelics(ids: string[], flatShippingPaise: number, taxBps: number, freeShippingThresholdPaise = DEFAULT_FREE_SHIPPING_THRESHOLD_INR * 100, now: Date = new Date(), freeShippingUntil: string | null = DEFAULT_FREE_SHIPPING_UNTIL): { ok: true; quote: Quote } | { ok: false; error: string; unavailable: string[] } {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return { ok: false, error: "The cart is empty.", unavailable: [] };
  if (unique.length > 12) return { ok: false, error: "Too many pieces in one dispatch.", unavailable: [] };
  const unavailable: string[] = [];
  const lines: Line[] = [];
  for (const id of unique) {
    const relic = relicById(id);
    if (!sellable(relic)) {
      unavailable.push(id);
      continue;
    }
    lines.push({
      id: relic.id,
      name: relic.name,
      number: relic.number,
      image: relic.image,
      quantity: 1,
      pricePaise: paiseFromRupees(relic.price),
    });
  }
  if (unavailable.length) {
    return { ok: false, error: "One of these pieces is not available.", unavailable };
  }
  const subtotalPaise = lines.reduce((sum, line) => sum + line.pricePaise, 0);
  return { ok: true, quote: { lines, ...totals(subtotalPaise, shippingFor(subtotalPaise, flatShippingPaise, freeShippingThresholdPaise, now, freeShippingUntil), taxBps) } };
}

function sellable(relic: Relic | undefined): relic is Relic & { price: number } {
  return !!relic && relic.status === "AVAILABLE" && typeof relic.price === "number" && relic.price > 0;
}

export function readMoneyEnv(source: Record<string, string | undefined>) {
  const shipping = readWhole(source.SHIPPING_INR, "SHIPPING_INR", 0, 100000, DEFAULT_SHIPPING_INR);
  const freeThreshold = readWhole(source.FREE_SHIPPING_THRESHOLD_INR, "FREE_SHIPPING_THRESHOLD_INR", 0, 1000000, DEFAULT_FREE_SHIPPING_THRESHOLD_INR);
  const taxBps = readWhole(source.TAX_BPS, "TAX_BPS", 0, 10000);
  const freeUntil = readFreeShippingUntil(source.FREE_SHIPPING_UNTIL);
  if (!shipping.ok) return shipping;
  if (!freeThreshold.ok) return freeThreshold;
  if (!taxBps.ok) return taxBps;
  if (!freeUntil.ok) return freeUntil;
  return { ok: true as const, shippingPaise: shipping.value * 100, freeShippingThresholdPaise: freeThreshold.value * 100, freeShippingUntil: freeUntil.value, taxBps: taxBps.value, taxConfigured: source.TAX_BPS?.trim() !== undefined && source.TAX_BPS.trim() !== "" };
}

function readWhole(raw: string | undefined, name: string, min: number, max: number, fallback = 0) {
  if (raw == null || raw.trim() === "") return { ok: true as const, value: fallback };
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    return { ok: false as const, error: `${name} must be a whole number from ${min} to ${max}.` };
  }
  return { ok: true as const, value };
}

function readFreeShippingUntil(raw: string | undefined) {
  if (raw == null || raw.trim() === "") return { ok: true as const, value: DEFAULT_FREE_SHIPPING_UNTIL as string | null };
  const value = raw.trim().toLowerCase();
  if (value === "off" || value === "none") return { ok: true as const, value: null };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    return { ok: false as const, error: "FREE_SHIPPING_UNTIL must be YYYY-MM-DD or off." };
  }
  return { ok: true as const, value: value as string | null };
}
