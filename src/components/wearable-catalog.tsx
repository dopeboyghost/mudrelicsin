import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { inr, relicById, wearableChain } from "@/data/catalog";
import { useCart } from "@/lib/cart";

const series = [
  { id: "001" as const, title: "SERIES 001", ids: ["038", "039", "040", "041", "042", "043", "044"] },
  { id: "002" as const, title: "SERIES 002", ids: ["045", "046", "047", "048"] },
];

function PendantCard({ id }: { id: string }) {
  const relic = relicById(id)!;
  const { has, hasChain, add, setChain } = useCart();
  const [open, setOpen] = useState(false);
  const [newChain, setNewChain] = useState(false);
  const chained = hasChain(id);
  const inCart = has(id);
  const selectedChain = inCart ? chained : newChain;
  const hasPrice = relic.price != null;

  return (
    <article className="wearable-card group relative isolate overflow-hidden border border-cyan-200/25 bg-[#07090c]">
      <button type="button" className="wearable-image-slot block w-full text-left" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={`${open ? "Hide" : "Show"} ${relic.name} details`}>
        <img src={relic.image} alt={`${relic.name} pendant photograph`} className="h-full w-full bg-black object-contain" />
        <span className="wearable-slot-mark">PENDANT {relic.pendantNumber}</span>
      </button>
      <div className={`wearable-info absolute inset-x-0 bottom-0 z-10 translate-y-full border-t border-cyan-200/40 bg-black/95 p-4 transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-within:translate-y-0 ${open ? "!translate-y-0" : ""}`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">{relic.number} · {relic.wearableSeries}</p>
            <h3 className="mt-1 font-display text-3xl leading-none text-white">{relic.name}</h3>
          </div>
          <div className="shrink-0 text-right font-mono text-sm text-cyan-200"><p>{hasPrice ? inr(relic.price!) : "PRICE PENDING"}</p>{selectedChain ? <p className="text-[10px] text-white/60">+{inr(wearableChain.price)} CHAIN</p> : null}</div>
        </div>
        <p className="mt-2 font-mono text-[10px] tracking-widest text-white/60">SIZE {relic.wearableSize} · AVAILABLE</p>
        <label className={`mt-3 flex min-h-11 items-center gap-2 font-mono text-xs text-white ${!relic.chainEligible ? "opacity-50" : ""}`}>
          <input type="checkbox" checked={selectedChain} disabled={!relic.chainEligible} onChange={(event) => inCart ? setChain(id, event.target.checked) : setNewChain(event.target.checked)} className="h-4 w-4 accent-cyan-300" />
          Add chain +{inr(wearableChain.price)} <span className="text-white/45">{wearableChain.name} · {wearableChain.number}</span>
        </label>
        <p className="mb-3 font-mono text-sm text-cyan-200">TOTAL {hasPrice ? inr(relic.price! + (selectedChain ? wearableChain.price : 0)) : selectedChain ? `PRICE PENDING · CHAIN +${inr(wearableChain.price)}` : "PRICE PENDING"}</p>
        {inCart ? (
          <Link to="/cart" className="flex min-h-11 w-full items-center justify-center border border-cyan-200 px-4 font-mono text-xs tracking-widest text-cyan-100">IN CART · VIEW BAG</Link>
        ) : (
          <button type="button" disabled={!hasPrice} onClick={() => add(id, selectedChain)} className="min-h-11 w-full bg-cyan-200 px-4 font-mono text-xs tracking-widest text-black transition-colors hover:bg-white disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/45">
            {hasPrice ? "ADD TO CART" : "AWAITING PRICE"}
          </button>
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] bg-gradient-to-t from-black/85 to-transparent p-4 pt-16 transition-opacity group-hover:opacity-0 group-focus-within:opacity-0">
        <p className="font-mono text-[10px] tracking-widest text-cyan-200">{relic.number}</p>
        <h3 className="mt-1 font-display text-3xl leading-none text-white">{relic.name}</h3>
        <p className="mt-1 font-mono text-xs text-white/65">{hasPrice ? inr(relic.price!) : "PRICE PENDING"} · AVAILABLE</p>
      </div>
    </article>
  );
}

export function WearableCatalog() {
  return (
    <div className="archive-field wearable-field min-h-dvh text-fg">
      <header className="wearable-header sticky top-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center"><img src="/mud-relics-logo.webp" alt="MUD RELICS" className="brand-mark h-11 w-auto sm:h-16" /></Link>
          <nav className="flex items-center gap-4 font-mono text-[10px] tracking-widest sm:text-xs">
            <Link to="/archive" search={{ wing: undefined }} className="text-black">ARCHIVE</Link><Link to="/cart" className="text-black">CART</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <section className="wearable-hero relative grid gap-7 border-b border-cyan-200/30 py-10 sm:py-16 lg:grid-cols-[1fr_0.72fr] lg:items-end">
          <div className="relative z-[1]">
            <p className="font-mono text-xs tracking-[0.25em] text-cyan-200">MUD RELICS · OBJECTS TO BE WORN</p>
            <h1 className="wearable-heading mt-3 font-display text-6xl leading-[0.88] tracking-wide text-cyan-200 sm:text-8xl">WEARABLE<br />ART<span className="text-white">//</span></h1>
            <p className="mt-5 max-w-xl font-mono text-xs leading-6 tracking-widest text-white/70">OBJECTS TO BE WORN. ARTIFACTS TO BE FOUND.<br />ELEVEN PENDANTS · TWO SERIES · ONE ARCHIVE</p>
            <div className="mt-6 flex gap-3 font-mono text-[10px] tracking-widest">
              <a href="#series-001" className="border border-cyan-200/50 px-3 py-3 text-cyan-100">SERIES 001 ↓</a>
              <a href="#series-002" className="border border-cyan-200/50 px-3 py-3 text-cyan-100">SERIES 002 ↓</a>
            </div>
          </div>
          <p className="max-w-sm font-mono text-xs leading-6 text-white/55 lg:justify-self-end">Select an artifact to reveal its details. Tap on mobile. Each pendant has its own photo slot; the reference boards below remain collection artwork only.</p>
        </section>
        {series.map((group) => (
          <section key={group.id} id={`series-${group.id}`} className="scroll-mt-24 py-10 sm:py-14">
            <div className="mb-5 flex items-end justify-between border-b border-cyan-200/30 pb-3">
              <div><p className="font-mono text-[10px] tracking-[0.25em] text-cyan-200">WEARABLE ART // ARCHIVE SERIES</p><h2 className="mt-1 font-display text-4xl text-white sm:text-5xl">{group.title}</h2></div>
              <p className="font-mono text-[10px] tracking-widest text-white/55">{String(group.ids.length).padStart(2, "0")} OBJECTS</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.ids.map((id) => <PendantCard key={id} id={id} />)}
            </div>
          </section>
        ))}
        <section className="border-t border-cyan-200/25 py-10">
          <details className="group">
            <summary className="flex min-h-12 cursor-pointer items-center justify-between font-mono text-xs tracking-widest text-cyan-100"><span>COLLECTION REFERENCE BOARDS</span><span className="transition-transform group-open:rotate-45">＋</span></summary>
            <p className="mb-5 max-w-xl font-mono text-[10px] leading-5 text-white/55">Series artwork for reference. These boards are not individual product photographs.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {series.map((group) => <figure key={group.id} className="border border-cyan-200/25 bg-black p-2"><img src={`/wearables/series-${group.id}-board.png`} alt={`${group.title} wearable art collection reference board`} className="mx-auto max-h-[75vh] w-auto object-contain" /><figcaption className="px-2 py-3 font-mono text-[10px] tracking-widest text-cyan-100">{group.title} · REFERENCE ARTWORK</figcaption></figure>)}
            </div>
          </details>
        </section>
      </main>
      <footer className="border-t border-cyan-200/25 px-4 py-6 text-center font-mono text-[10px] tracking-widest text-white/50">MUD RELICS · KOCHI · WEARABLE ART ARCHIVE</footer>
    </div>
  );
}
