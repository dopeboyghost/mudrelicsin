import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { SiteHeader } from "@/components/archive";
import { inr, relicById } from "@/data/catalog";
import { wearablePendants } from "@/data/wearables";
import { track } from "@/lib/analytics";
import { useCart } from "@/lib/cart";
import { useStock } from "@/lib/payments/use-stock";
import { shippingLine } from "@/lib/shipping-copy";

export const Route = createFileRoute("/cart")({ component: CartPage });

function CartPage() {
  const { ids, add, remove } = useCart();
  const held = ids.map((id) => relicById(id)).filter((relic) => !!relic);
  const stock = useStock(held.map((relic) => relic.id));
  const purchasable = held.filter((relic) => relic.status === "AVAILABLE" && relic.price != null && !stock.blocked.has(relic.id));
  const total = purchasable.reduce((sum, relic) => sum + (relic.price ?? 0), 0);
  const ritual = wearablePendants.filter((pendant) => pendant.status === "AVAILABLE" && !ids.includes(pendant.id)).slice(0, 3);

  const viewedSignature = useRef<string | null>(null);
  useEffect(() => {
    const signature = [...ids].sort().join(",");
    if (viewedSignature.current === signature) return;
    viewedSignature.current = signature;
    track("view_cart", {
      currency: "INR",
      value: total,
      items: held.map((relic) => ({
        item_id: relic.id,
        item_name: relic.name,
        item_brand: "MUD RELICS",
        item_category: relic.category,
        price: relic.price ?? undefined,
        quantity: 1,
      })),
    });
    // held/total derive from ids; signature guard prevents duplicate fires.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  return (
    <div className="archive-field min-h-dvh text-fg">
      <SiteHeader />
      <main className="cart-sheet on-swirl mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h1>
            <img src="/brand/cart-word.webp" alt="CART" className="cart-mark" />
          </h1>
          <p className="cart-held">{String(held.length).padStart(2, "0")}</p>
        </div>
        <p className="mt-4 font-serif text-2xl text-parchment">What you found</p>
        {held.length === 0 ? (
          <div className="mt-10">
            <p className="text-base leading-relaxed text-fg">The cart is empty.</p>
            <Link to="/" hash="archive" className="cart-checkout mt-6 inline-flex min-h-11 items-center px-5 font-mono text-xs tracking-widest">
              ENTER THE ARCHIVE
            </Link>
          </div>
        ) : (
          <>
            <ul className="cart-lines mt-8 divide-y divide-[rgba(85,232,255,0.35)] border-y border-[rgba(85,232,255,0.35)]">
              {held.map((relic) => {
                const blocked = relic.status !== "AVAILABLE" || stock.blocked.has(relic.id);
                return (
                  <li key={relic.id} className="flex gap-4 py-4">
                    <Link to="/relics/$id" params={{ id: relic.id }} className="block w-24 shrink-0 bg-black">
                      <img src={relic.image} alt={relic.name} className="aspect-[3/4] w-full object-contain" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      {relic.number ? <p className="font-mono text-xs tracking-widest text-gold">{relic.number}</p> : null}
                      <Link to="/relics/$id" params={{ id: relic.id }} className="mt-1 font-display text-3xl leading-none text-parchment">
                        {relic.name}
                      </Link>
                      <p className="mt-2 font-mono text-sm text-gold">{relic.price != null ? inr(relic.price) : ""}</p>
                      <p className="font-mono text-xs text-muted">QTY 1 · {relic.edition}</p>
                      {blocked ? <p className="mt-2 font-mono text-xs tracking-widest text-muted">NOT AVAILABLE</p> : null}
                      <button type="button" onClick={() => { track("remove_from_cart", { currency: "INR", value: relic.price ?? undefined, items: [{ item_id: relic.id, item_name: relic.name, item_brand: "MUD RELICS", item_category: relic.category, price: relic.price ?? undefined, quantity: 1 }] }); remove(relic.id); }} className="cart-remove mt-auto inline-flex min-h-11 items-center self-start font-mono text-xs tracking-widest">
                        REMOVE
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 flex items-baseline justify-between">
              <p className="font-mono text-xs tracking-widest text-muted">ITEMS</p>
              <p className="font-display text-4xl text-gold">{inr(total)}</p>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-fg">
              These are one of one, so the quantity stays at 1. {shippingLine()} Nothing is paid on this page.
            </p>
            {purchasable.length > 0 ? (
              <Link to="/checkout" className="cart-checkout mt-6 inline-flex min-h-11 items-center px-5 font-mono text-xs tracking-widest">
                CHECKOUT
              </Link>
            ) : null}
            {ritual.length > 0 ? (
              <section className="mt-12 border-t border-[rgba(85,232,255,0.35)] pt-8">
                <p className="font-mono text-xs tracking-[0.22em] text-gold">COMPLETE THE RITUAL</p>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-fg">Tiny artifacts made to leave the archive. One of one, like everything you found.</p>
                <ul className="mt-6 grid grid-cols-3 gap-3">
                  {ritual.map((pendant) => (
                    <li key={pendant.id} className="bg-black p-2">
                      <img src={pendant.image} alt={pendant.name} loading="lazy" decoding="async" width={400} height={400} className="aspect-square w-full object-contain" />
                      <p className="mt-2 font-mono text-[10px] tracking-widest text-gold">{pendant.number}</p>
                      <p className="font-display text-xl leading-none text-parchment">{pendant.name}</p>
                      <p className="mt-1 font-mono text-xs text-gold">{inr(pendant.price)}</p>
                      <button
                        type="button"
                        onClick={() => { track("add_to_cart", { currency: "INR", value: pendant.price, items: [{ item_id: pendant.id, item_name: pendant.name, item_brand: "MUD RELICS", item_category: "PENDANTS", item_list_id: "cart_cross_sell", item_list_name: "Complete the Ritual", price: pendant.price, quantity: 1 }] }); add(pendant.id); }}
                        className="cart-checkout mt-3 inline-flex min-h-11 w-full items-center justify-center px-2 font-mono text-[10px] tracking-widest"
                      >
                        ADD TO CART
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
