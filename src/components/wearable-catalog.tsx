import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { inr } from "@/data/catalog";
import { wearablePendants } from "@/data/wearables";
import { useCart } from "@/lib/cart";

const pointCount = wearablePendants.length - 1;

export function WearableCatalog() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [addedName, setAddedName] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const selected = wearablePendants[selectedIndex]!;
  const { add, count, ids } = useCart();
  const networkRef = useRef<HTMLElement>(null);
  const addLock = useRef(false);
  const pointerStart = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const selectedQuantity = ids.filter((item) => item === selected.id).length;

  useEffect(() => {
    const network = networkRef.current;
    if (!network || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(network);
    return () => observer.disconnect();
  }, []);

  function select(index: number) {
    setSelectedIndex((index + wearablePendants.length) % wearablePendants.length);
    setAddedName("");
  }

  function addSelected() {
    if (addLock.current) return;
    addLock.current = true;
    add(selected.id);
    setAddedName(selected.name);
    window.setTimeout(() => {
      addLock.current = false;
      setAddedName("");
    }, 650);
  }

  function onPointerDown(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointerStart.current = event.clientX;
  }

  function onPointerUp(event: React.PointerEvent<HTMLElement>) {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (start == null) return;
    const delta = event.clientX - start;
    if (Math.abs(delta) < 48) return;
    const steps = Math.max(1, Math.round(Math.abs(delta) / 115));
    suppressClick.current = true;
    select(selectedIndex + (delta < 0 ? steps : -steps));
    window.setTimeout(() => { suppressClick.current = false; }, 0);
  }

  function onPointerCancel() {
    pointerStart.current = null;
  }

  function onClickCapture(event: React.MouseEvent<HTMLElement>) {
    if (!suppressClick.current) return;
    event.preventDefault();
    event.stopPropagation();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      select(selectedIndex + (event.key === "ArrowRight" ? 1 : -1));
    }
  }

  const networkNodes = wearablePendants.map((pendant, index) => {
    const active = index === selectedIndex;
    const orbitSlot = (index - selectedIndex - 1 + wearablePendants.length) % wearablePendants.length;
    const angle = -90 + orbitSlot * (360 / pointCount);
    const radians = (angle * Math.PI) / 180;
    const x = active ? 0 : Math.cos(radians) * 44;
    const y = active ? 0 : Math.sin(radians) * 43;
    return { pendant, index, active, angle, x, y };
  });

  return (
    <div className="wearable-field px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <section className="wearable-hero relative border-b border-cyan-200/20 py-10 sm:py-14">
          <p className="font-mono text-xs tracking-[0.25em] text-cyan-200">MUD RELICS · ARCHIVE COLLECTION</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="wearable-heading font-display text-5xl leading-[0.92] tracking-wide text-cyan-200 sm:text-7xl">RELIC<br className="sm:hidden" /> NETWORK<span className="text-white"> //</span></h2>
              <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-white/60 sm:text-xs">FIND AN ARTIFACT · SELECT TO CONNECT</p>
            </div>
            <Link to="/cart" className="border border-cyan-200/35 px-4 py-3 font-mono text-xs tracking-widest text-cyan-100">YOUR BAG · {String(count).padStart(2, "0")}</Link>
          </div>
        </section>

        <section
          ref={networkRef}
          className={`relic-network ${isVisible ? "is-visible" : ""}`}
          aria-label="Relic network selection"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onClickCapture={onClickCapture}
        >
          <div className="relic-network-map" aria-label="Select one of eleven wearable pendants">
            <svg className="relic-network-lines" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
              {networkNodes.filter((node) => !node.active).map(({ pendant, x, y }) => (
                <line key={pendant.id} x1="500" y1="350" x2={500 + (x / 44) * 440} y2={350 + (y / 43) * 301} />
              ))}
            </svg>
            <div className="relic-network-halo" aria-hidden="true" />
            {networkNodes.map(({ pendant, index, active, x, y }) => (
              <button
                key={pendant.id}
                type="button"
                aria-label={active ? `Add ${pendant.name} to cart` : `Select ${pendant.name}, ${pendant.number}`}
                aria-pressed={active}
                onClick={() => active ? addSelected() : select(index)}
                className={`network-node ${active ? "is-active" : ""}`}
                style={{ "--node-x": `${x}cqw`, "--node-y": `${y}cqh`, "--node-delay": `${(index % 5) * -0.8}s` } as React.CSSProperties}
              >
                <img src={pendant.image} alt="" loading={active ? "eager" : "lazy"} fetchPriority={active ? "high" : "auto"} decoding="async" />
                {!active && <span className="network-node-label">{pendant.name}</span>}
                {active && <span className="network-active-mark" aria-hidden="true">ACTIVE</span>}
              </button>
            ))}
          </div>

          <div className="network-selection" aria-live="polite">
            <p className="font-mono text-[10px] tracking-[.24em] text-cyan-100/65">YOUR SELECTION · SERIES {selected.series}</p>
            <h3 className="mt-2 font-display text-4xl leading-none text-white sm:text-5xl">{selected.name}</h3>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-widest text-white/60 sm:text-xs">
              <span>{selected.number}</span><span aria-hidden="true">·</span><span>SIZE {selected.size.toUpperCase()}</span>
            </div>
            <p className="mt-4 font-display text-4xl text-cyan-100">{inr(selected.price)}</p>
            <p className="mt-1 font-mono text-[9px] tracking-[.2em] text-emerald-200">AVAILABLE</p>
            <button type="button" onClick={addSelected} disabled={addLock.current} className="mt-5 inline-flex min-h-12 min-w-52 items-center justify-between gap-6 border border-cyan-100/50 px-5 font-mono text-xs font-bold tracking-[.14em] text-cyan-50 transition-colors hover:border-cyan-100 hover:bg-cyan-100 hover:text-black disabled:opacity-60">
              <span>{addedName === selected.name ? "ADDED TO YOUR BAG" : "ADD TO CART"}</span><span aria-hidden="true">↗</span>
            </button>
            <p className="mt-3 min-h-4 font-mono text-[9px] tracking-widest text-cyan-100/70">{addedName ? `${addedName.toUpperCase()} ADDED · BAG ${count}` : selectedQuantity > 0 ? `IN YOUR BAG · QTY ${selectedQuantity}` : ""}</p>
          </div>
          <div className="network-counter" aria-label={`Relic ${selectedIndex + 1} of ${wearablePendants.length}`}>
            <span>{String(selectedIndex + 1).padStart(2, "0")}</span><span className="network-counter-divider">/</span><span>{String(wearablePendants.length).padStart(2, "0")}</span>
          </div>
          <p className="network-instruction">DRAG · TAP A NODE · ARROW KEYS</p>
        </section>
      </div>
    </div>
  );
}
