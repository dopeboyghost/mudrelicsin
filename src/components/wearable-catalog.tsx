import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { inr } from "@/data/catalog";
import { wearablePendants } from "@/data/wearables";
import { track } from "@/lib/analytics";
import { useCart } from "@/lib/cart";
import { useStock } from "@/lib/payments/use-stock";

const series = [
  { id: "001" as const, title: "SERIES 001" },
  { id: "002" as const, title: "SERIES 002" },
];

function PendantCard({ pendant, blocked }: { pendant: (typeof wearablePendants)[number]; blocked: boolean }) {
  const cart = useCart();
  const held = cart.has(pendant.id);
  const open = pendant.status === "AVAILABLE" && !blocked;
  const statusLabel = pendant.status !== "AVAILABLE" ? pendant.status : blocked ? "NOT AVAILABLE" : "AVAILABLE";

  return (
    <article className="wearable-card group relative isolate flex flex-col overflow-hidden border border-cyan-200/25 bg-[#07090c]">
      <div className="wearable-image-slot relative block w-full">
        <img
          src={pendant.image}
          alt={`${pendant.name} pendant`}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full bg-black object-contain"
        />
        <span className="wearable-slot-mark">{pendant.number}</span>
      </div>
      <div className="wearable-info flex flex-1 flex-col border-t border-cyan-200/40 bg-black/95 p-4">
        <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">{pendant.number} · SERIES {pendant.series}</p>
        <div className="mt-1 flex items-start justify-between gap-2">
          <h3 className="font-display text-3xl leading-none text-white">{pendant.name}</h3>
          <p className="shrink-0 font-mono text-sm text-cyan-200">{inr(pendant.price)}</p>
        </div>
        <p className="mt-2 font-mono text-[10px] tracking-widest text-white/60">SIZE {pendant.size.toUpperCase()} · {statusLabel}</p>
        {open ? (
          held ? (
            <Link
              to="/cart"
              className="cart-checkout mt-4 inline-flex min-h-11 w-full items-center justify-center px-2 font-mono text-[10px] tracking-widest"
            >
              IN THE CART
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => { track("add_to_cart", { currency: "INR", value: pendant.price, items: [{ item_id: pendant.id, item_name: pendant.name, item_brand: "MUD RELICS", item_category: "PENDANTS", price: pendant.price, quantity: 1 }] }); cart.add(pendant.id); }}
              className="cart-checkout mt-4 inline-flex min-h-11 w-full items-center justify-center px-2 font-mono text-[10px] tracking-widest"
            >
              ADD TO CART
            </button>
          )
        ) : (
          <p className="mt-4 inline-flex min-h-11 w-full items-center justify-center border border-cyan-200/25 px-2 font-mono text-[10px] tracking-widest text-white/50">
            {statusLabel}
          </p>
        )}
      </div>
    </article>
  );
}

/** Rendered inside the existing Archive → Wearables filter, not as a second page. */
export function WearableCatalog() {
  const stock = useStock(wearablePendants.map((pendant) => pendant.id));

  useEffect(() => {
    track("view_item_list", {
      item_list_id: "wearables",
      item_list_name: "Wearable Art",
      items: wearablePendants.map((pendant, i) => ({
        item_id: pendant.id,
        item_name: pendant.name,
        item_brand: "MUD RELICS",
        item_category: "PENDANTS",
        item_list_id: "wearables",
        item_list_name: "Wearable Art",
        index: i,
        price: pendant.price,
        quantity: 1,
      })),
    });
  }, []);

  return (
    <div className="wearable-field px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <section className="wearable-hero relative grid gap-7 border-b border-cyan-200/30 py-10 sm:py-16 lg:grid-cols-[1fr_0.72fr] lg:items-end">
          <div className="relative z-[1]">
            <p className="font-mono text-xs tracking-[0.25em] text-cyan-200">MUD RELICS · OBJECTS TO BE WORN</p>
            <h2 className="wearable-heading mt-3 font-display text-6xl leading-[0.88] tracking-wide text-cyan-200 sm:text-8xl">
              WEARABLE<br />ART<span className="text-white">//</span>
            </h2>
            <p className="mt-5 max-w-xl font-mono text-xs leading-6 tracking-widest text-white/70">
              OBJECTS TO BE WORN. ARTIFACTS TO BE FOUND.<br />ELEVEN PENDANTS · TWO SERIES · ONE ARCHIVE
            </p>
            <div className="mt-6 flex gap-3 font-mono text-[10px] tracking-widest">
              <a href="#series-001" className="border border-cyan-200/50 px-3 py-3 text-cyan-100">SERIES 001 ↓</a>
              <a href="#series-002" className="border border-cyan-200/50 px-3 py-3 text-cyan-100">SERIES 002 ↓</a>
            </div>
          </div>
          <p className="max-w-sm font-mono text-xs leading-6 text-white/55 lg:justify-self-end">
            One of one, like everything in the archive. Each object is shown in its own photograph. Add it to the cart to claim it.
          </p>
        </section>
        {series.map((group) => {
          const pendants = wearablePendants.filter((pendant) => pendant.series === group.id);
          return (
            <section key={group.id} id={`series-${group.id}`} className="scroll-mt-24 py-10 sm:py-14">
              <div className="mb-5 flex items-end justify-between border-b border-cyan-200/30 pb-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-cyan-200">WEARABLE ART // ARCHIVE SERIES</p>
                  <h3 className="mt-1 font-display text-4xl text-white sm:text-5xl">{group.title}</h3>
                </div>
                <p className="font-mono text-[10px] tracking-widest text-white/55">{String(pendants.length).padStart(2, "0")} OBJECTS</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {pendants.map((pendant) => <PendantCard key={pendant.id} pendant={pendant} blocked={stock.blocked.has(pendant.id)} />)}
              </div>
            </section>
          );
        })}
        <section className="border-t border-cyan-200/25 py-10">
          <details className="group">
            <summary className="flex min-h-12 cursor-pointer items-center justify-between font-mono text-xs tracking-widest text-cyan-100">
              <span>COLLECTION REFERENCE BOARDS</span><span className="transition-transform group-open:rotate-45">＋</span>
            </summary>
            <p className="mb-5 max-w-xl font-mono text-[10px] leading-5 text-white/55">Series artwork for reference. These boards are not individual product photographs.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {series.map((group) => (
                <figure key={group.id} className="border border-cyan-200/25 bg-black p-2">
                  <img src={`/wearables/series-${group.id}-board.png`} alt={`${group.title} wearable art collection reference board`} loading="lazy" className="mx-auto max-h-[75vh] w-auto object-contain" />
                  <figcaption className="px-2 py-3 font-mono text-[10px] tracking-widest text-cyan-100">{group.title} · REFERENCE ARTWORK</figcaption>
                </figure>
              ))}
            </div>
          </details>
        </section>
      </div>
    </div>
  );
}
