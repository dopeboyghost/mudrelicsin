// Free-shipping promo window. Server quote logic lives in
// src/lib/payments/money.ts (FREE_SHIPPING_UNTIL env, same default date);
// keep the two dates in sync.
export const FREE_SHIPPING_UNTIL = "2026-12-31";

export function istDateString(now: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function freeShippingPromoActive(now: Date = new Date()) {
  return istDateString(now) <= FREE_SHIPPING_UNTIL;
}

export function shippingLine(now: Date = new Date()) {
  return freeShippingPromoActive(now)
    ? "Free shipping across India till Dec 31 · then ₹99, free above ₹1,499 · Dispatched from Kochi in 3–5 days."
    : "Ships across India · ₹99 · Free above ₹1,499 · Dispatched from Kochi in 3–5 days.";
}
