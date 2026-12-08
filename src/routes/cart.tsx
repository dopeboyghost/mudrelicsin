import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/archive";
import { inr, relicById } from "@/data/catalog";
import { wearableById } from "@/data/wearables";
import { useCart } from "@/lib/cart";
import { useStock } from "@/lib/payments/use-stock";

export const Route = createFileRoute("/cart")({ component: CartPage });

function CartPage() {
  const { ids, add, decrement, remove } = useCart();
  const quantities = new Map<string, number>();
  ids.forEach((id) => quantities.set(id, (quantities.get(id) ?? 0) + 1));
  const held = [...quantities].map(([id, quantity]) => ({ product: relicById(id) ?? wearableById(id), quantity })).filter((line) => !!line.product);
  const stock = useStock(held.map(({ product }) => product!.id));
  const purchasable = held.filter(({ product }) => product && product.price != null && ("status" in product ? product.status === "AVAILABLE" : true) && !stock.blocked.has(product.id));
  const total = purchasable.reduce((sum, { product, quantity }) => sum + (product?.price ?? 0) * quantity, 0);

  return (
    <div className="archive-field min-h-dvh text-fg">
      <SiteHeader />
      <main className="cart-sheet on-swirl mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h1>
            <img src="/brand/cart-word.webp" alt="CART" className="cart-mark" />
          </h1>
          <p className="cart-held">{String(ids.length).padStart(2, "0")}</p>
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
              {held.map(({ product, quantity }) => {
                if (!product) return null;
                const isWearable = "series" in product;
                const blocked = ("status" in product && product.status !== "AVAILABLE") || stock.blocked.has(product.id);
                return (
                  <li key={product.id} className="flex gap-4 py-4">
                    {isWearable ? (
                      <Link to="/archive" search={{ wing: "wearables" }} className="block w-24 shrink-0 bg-black">
                        <img src={product.image} alt="" className="aspect-[3/4] w-full object-contain" />
                      </Link>
                    ) : (
                      <Link to="/relics/$id" params={{ id: product.id }} className="block w-24 shrink-0 bg-black">
                        <img src={product.image} alt="" className="aspect-[3/4] w-full object-contain" />
                      </Link>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col">
                      {product.number ? <p className="font-mono text-xs tracking-widest text-gold">{product.number}</p> : null}
                      {isWearable ? (
                        <Link to="/archive" search={{ wing: "wearables" }} className="mt-1 font-display text-3xl leading-none text-parchment">{product.name}</Link>
                      ) : (
                        <Link to="/relics/$id" params={{ id: product.id }} className="mt-1 font-display text-3xl leading-none text-parchment">{product.name}</Link>
                      )}
                      <p className="mt-2 font-mono text-sm text-gold">{product.price != null ? inr(product.price * quantity) : ""}</p>
                      <p className="font-mono text-xs text-muted">QTY {quantity}{isWearable ? ` · SERIES ${product.series}` : ` · ${product.edition}`}</p>
                      {isWearable ? (
                        <div className="mt-3 inline-flex items-center gap-2 font-mono text-xs">
                          <button type="button" aria-label={`Decrease ${product.name} quantity`} onClick={() => decrement(product.id)} className="min-h-11 min-w-11 border border-forest text-lg text-parchment">−</button>
                          <span className="min-w-8 text-center text-cyan-100">{quantity}</span>
                          <button type="button" aria-label={`Increase ${product.name} quantity`} onClick={() => add(product.id)} className="min-h-11 min-w-11 border border-forest text-lg text-parchment">+</button>
                        </div>
                      ) : null}
                      {blocked ? <p className="mt-2 font-mono text-xs tracking-widest text-muted">NOT AVAILABLE</p> : null}
                      <button type="button" onClick={() => remove(product.id)} className="cart-remove mt-auto inline-flex min-h-11 items-center self-start font-mono text-xs tracking-widest">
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
              Pendant quantities are shown per design. Shipping is added at checkout only if a charge has been configured. Nothing is paid on this page.
            </p>
            {purchasable.length > 0 ? (
              <Link to="/checkout" className="cart-checkout mt-6 inline-flex min-h-11 items-center px-5 font-mono text-xs tracking-widest">
                CHECKOUT
              </Link>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
