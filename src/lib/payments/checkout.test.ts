import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createRequire } from "node:module";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { freeShippingActive, hashToken, paiseFromRupees, quoteRelics, readMoneyEnv, shippingFor, tokensMatch, totals } from "./money.ts";
import { claimRelic, holdRelic, markPaid, markRefunded, releaseHolds, rememberEvent, type Queryable } from "./stock.ts";

const require = createRequire(import.meta.url);
const utils = require("razorpay/dist/utils/razorpay-utils.js") as {
  validatePaymentVerification: (params: { order_id: string; payment_id: string }, signature: string, secret: string) => boolean;
  validateWebhookSignature: (body: string, signature: string, secret: string) => boolean;
};

test("server quote uses catalogue prices and ignores a client total", () => {
  const quoted = quoteRelics(["005", "005", "019"], 0, 0);
  assert.equal(quoted.ok, true);
  if (!quoted.ok) return;
  assert.equal(quoted.quote.lines.length, 2);
  assert.equal(quoted.quote.amountPaise, paiseFromRupees(699 + 1699));
  const taxed = totals(quoted.quote.subtotalPaise, 5000, 1800);
  assert.equal(taxed.shippingPaise, 5000);
  assert.equal(taxed.taxPaise, Math.round(((quoted.quote.subtotalPaise + 5000) * 1800) / 10000));
});

test("shipping defaults to the approved policy and env can override it", () => {
  const money = readMoneyEnv({});
  assert.equal(money.ok, true);
  if (!money.ok) return;
  assert.equal(money.shippingPaise, paiseFromRupees(99));
  assert.equal(money.freeShippingThresholdPaise, paiseFromRupees(1499));
  assert.equal(money.taxBps, 0);
  assert.equal(readMoneyEnv({ SHIPPING_INR: "nope" }).ok, false);
  assert.equal(readMoneyEnv({ FREE_SHIPPING_THRESHOLD_INR: "nope" }).ok, false);
  const overridden = readMoneyEnv({ SHIPPING_INR: "149", FREE_SHIPPING_THRESHOLD_INR: "1999" });
  assert.equal(overridden.ok, true);
  if (!overridden.ok) return;
  assert.equal(overridden.shippingPaise, paiseFromRupees(149));
  assert.equal(overridden.freeShippingThresholdPaise, paiseFromRupees(1999));
});

test("shipping is flat below the threshold and free at or above it", () => {
  const below = quoteRelics(["005"], paiseFromRupees(99), 0, paiseFromRupees(1499), new Date("2027-01-15T00:00:00Z"));
  assert.equal(below.ok, true);
  if (!below.ok) return;
  assert.equal(below.quote.subtotalPaise, paiseFromRupees(699));
  assert.equal(below.quote.shippingPaise, paiseFromRupees(99));
  assert.equal(below.quote.amountPaise, paiseFromRupees(699 + 99));
  const above = quoteRelics(["005", "019"], paiseFromRupees(99), 0, paiseFromRupees(1499), new Date("2027-01-15T00:00:00Z"));
  assert.equal(above.ok, true);
  if (!above.ok) return;
  assert.equal(above.quote.subtotalPaise, paiseFromRupees(699 + 1699));
  assert.equal(above.quote.shippingPaise, 0);
  assert.equal(above.quote.amountPaise, above.quote.subtotalPaise);
});

test("free shipping promo runs through Dec 31 IST then policy resumes", () => {
  const flat = paiseFromRupees(99);
  const threshold = paiseFromRupees(1499);
  const small = paiseFromRupees(699);
  // During promo: free even below threshold.
  assert.equal(shippingFor(small, flat, threshold, new Date("2026-12-21T12:00:00Z")), 0);
  // Dec 31 23:59 IST = 18:29 UTC — still free.
  assert.equal(freeShippingActive(new Date("2026-12-31T18:29:00Z")), true);
  assert.equal(shippingFor(small, flat, threshold, new Date("2026-12-31T18:29:00Z")), 0);
  // Jan 1 00:00 IST = Dec 31 18:30 UTC — promo over, flat resumes below threshold.
  assert.equal(freeShippingActive(new Date("2026-12-31T18:30:00Z")), false);
  assert.equal(shippingFor(small, flat, threshold, new Date("2026-12-31T18:30:00Z")), flat);
  // After expiry, free above threshold still applies.
  assert.equal(shippingFor(paiseFromRupees(2398), flat, threshold, new Date("2027-01-15T00:00:00Z")), 0);
  // Quote path honours it end to end.
  const quoted = quoteRelics(["005"], flat, 0, threshold, new Date("2026-12-25T00:00:00Z"));
  assert.equal(quoted.ok, true);
  if (quoted.ok) assert.equal(quoted.quote.shippingPaise, 0);
  // Kill-switch / override via env.
  assert.equal(readMoneyEnv({}).ok && readMoneyEnv({}).freeShippingUntil, "2026-12-31");
  const off = readMoneyEnv({ FREE_SHIPPING_UNTIL: "off" });
  assert.equal(off.ok, true);
  if (off.ok) assert.equal(off.freeShippingUntil, null);
  assert.equal(shippingFor(small, flat, threshold, new Date("2026-12-21T12:00:00Z"), null), flat);
  assert.equal(readMoneyEnv({ FREE_SHIPPING_UNTIL: "31-12-2026" }).ok, false);
});

test("sold and unpriced relics are refused", () => {
  const missing = quoteRelics(["999"], 0, 0);
  assert.equal(missing.ok, false);
});

test("official Razorpay signature accepts the real payload and rejects a tampered one", () => {
  const secret = "test_secret";
  const orderId = "order_test";
  const paymentId = "pay_test";
  const signature = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  assert.equal(utils.validatePaymentVerification({ order_id: orderId, payment_id: paymentId }, signature, secret), true);
  assert.equal(utils.validatePaymentVerification({ order_id: orderId, payment_id: paymentId }, "deadbeef", secret), false);
  const body = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { amount: 69900 } } } });
  const hook = createHmac("sha256", secret).update(body).digest("hex");
  assert.equal(utils.validateWebhookSignature(body, hook, secret), true);
  assert.equal(utils.validateWebhookSignature(body.replace("69900", "100"), hook, secret), false);
});

test("confirmation token does not match a different secret", () => {
  const hash = hashToken("alpha");
  assert.equal(tokensMatch("alpha", hash), true);
  assert.equal(tokensMatch("beta", hash), false);
});

async function database() {
  const pg = new PGlite();
  await pg.exec(`
    create table orders (
      id text primary key,
      token_hash text not null,
      razorpay_order_id text,
      razorpay_payment_id text,
      customer_name text not null,
      email text not null,
      phone text not null,
      address_line text not null,
      city text not null,
      state text not null,
      pin text not null,
      country text not null,
      items jsonb not null,
      subtotal_paise integer not null,
      shipping_paise integer not null,
      tax_paise integer not null,
      amount_paise integer not null,
      currency text not null default 'INR',
      payment_status text not null,
      order_status text not null,
      created_at timestamptz not null default now(),
      paid_at timestamptz
    );
    create table sold_relics (
      relic_id text primary key,
      order_id text not null,
      sold_at timestamptz not null default now()
    );
    create table stock_holds (
      relic_id text primary key,
      order_id text not null,
      held_until timestamptz not null
    );
    create table payment_events (
      event_id text primary key,
      order_id text,
      event_type text not null,
      created_at timestamptz not null default now()
    );
  `);
  const db: Queryable = {
    query: async <T>(text: string, params: unknown[] = []) => (await pg.query(text, params)).rows as T[],
  };
  return { pg, db };
}

test("one of one cannot be held twice, paid twice, or sold after payment", async () => {
  const { db } = await database();
  await db.query(
    `insert into orders (id, token_hash, customer_name, email, phone, address_line, city, state, pin, country, items, subtotal_paise, shipping_paise, tax_paise, amount_paise, payment_status, order_status)
     values ('MR1', 'hash', 'A', 'a@b.co', '9999999999', 'lane', 'Kochi', 'Kerala', '682001', 'India', $1::jsonb, 69900, 0, 0, 69900, 'created', 'PAYMENT PENDING')`,
    [JSON.stringify([{ id: "005", name: "VENOM", number: "x", image: "/a.webp", quantity: 1, pricePaise: 69900 }])],
  );
  await db.query(
    `insert into orders (id, token_hash, customer_name, email, phone, address_line, city, state, pin, country, items, subtotal_paise, shipping_paise, tax_paise, amount_paise, payment_status, order_status)
     values ('MR2', 'hash', 'B', 'b@b.co', '9999999999', 'lane', 'Kochi', 'Kerala', '682001', 'India', $1::jsonb, 69900, 0, 0, 100, 'created', 'PAYMENT PENDING')`,
    [JSON.stringify([{ id: "005", name: "VENOM", number: "x", image: "/a.webp", quantity: 1, pricePaise: 69900 }])],
  );
  assert.equal(await holdRelic(db, "005", "MR1"), true);
  assert.equal(await holdRelic(db, "005", "MR2"), false);
  await releaseHolds(db, "MR1");
  assert.equal(await holdRelic(db, "005", "MR2"), true);
  const wrong = await markPaid(db, { orderId: "MR2", paymentId: "pay_1", amountPaise: 50 });
  assert.equal(wrong.ok, false);
  if (!wrong.ok) assert.equal(wrong.reason, "amount");
  const paid = await markPaid(db, { orderId: "MR2", paymentId: "pay_1", amountPaise: 100 });
  assert.equal(paid.ok, true);
  const again = await markPaid(db, { orderId: "MR2", paymentId: "pay_1", amountPaise: 100 });
  assert.equal(again.ok, true);
  if (again.ok) assert.equal(again.already, true);
  assert.equal(await claimRelic(db, "005", "MR1"), false);
  const first = await rememberEvent(db, "evt_1", "MR2", "payment.captured");
  const duplicate = await rememberEvent(db, "evt_1", "MR2", "payment.captured");
  assert.equal(first, true);
  assert.equal(duplicate, false);
  const refund = await markRefunded(db, "MR2");
  assert.equal(refund.ok, true);
  assert.equal(await holdRelic(db, "005", "MR1"), true);
});
