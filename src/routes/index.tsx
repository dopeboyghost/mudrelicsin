import { createFileRoute, Link } from "@tanstack/react-router";
import { RelicCard, Roll, SiteHeader } from "@/components/archive";
import { Radio } from "@/components/radio";
import { WhatsAppChatLink } from "@/components/whatsapp";
import { PolicySection } from "@/components/policy";
import { byNumber, relics } from "@/data/catalog";
import { wearablePendants } from "@/data/wearables";
import { SectionHeader } from "@/components/section-header";
import { headers } from "@/data/headers";
import { freeShippingPromoActive } from "@/lib/shipping-copy";

export const Route = createFileRoute("/")({ component: Home });

const oneOfOne = ["018", "009", "003"];

function Home() {
  const recovered = [...relics].slice(-6).reverse();
  const singles = oneOfOne.map((id) => relics.find((relic) => relic.id === id)).filter((relic) => !!relic);

  return (
    <div className="archive-field min-h-dvh text-fg">
      <SiteHeader />
      <main>
        <SectionHeader slot={headers.home} variant="hero" className="archive-hero">
            <p className="hero-eyebrow font-mono text-[11px] tracking-[0.42em] text-parchment/85 sm:text-xs">
              HANDMADE CLAY&nbsp;&nbsp;ARTIFACTS
            </p>
            <svg className="hero-star" viewBox="0 0 48 48" aria-hidden="true">
              <path d="M24 2 L28.5 19.5 L46 24 L28.5 28.5 L24 46 L19.5 28.5 L2 24 L19.5 19.5 Z" fill="#55e8ff" />
              <ellipse cx="24" cy="24" rx="6.5" ry="4" fill="#000" />
              <circle cx="24" cy="24" r="2" fill="#f3efe4" />
            </svg>
            <h1 className="hero-title">MUD RELICS</h1>
            <p className="mt-4 font-serif text-xl leading-snug tracking-[0.14em] text-parchment uppercase sm:text-3xl">
              You didn't buy it.
              <br />
              You found it.
            </p>
            <p className="mt-8 font-mono text-[11px] tracking-[0.34em] text-parchment/90 sm:text-xs">
              {relics.filter((relic) => relic.status === "AVAILABLE").length + wearablePendants.filter((pendant) => pendant.status === "AVAILABLE").length} RELICS. NOT ALL HAVE BEEN FOUND.
            </p>
            {freeShippingPromoActive() && (
              <p className="mt-3 font-mono text-[11px] tracking-[0.34em] text-gold sm:text-xs">
                FREE SHIPPING ACROSS INDIA — TILL DEC 31
              </p>
            )}
            <span className="portal-frame mt-4">
              <span className="portal-corner portal-corner--tl" aria-hidden="true" />
              <span className="portal-corner portal-corner--br" aria-hidden="true" />
              <Link to="/archive" viewTransition className="portal-cta inline-flex min-h-14 items-center justify-center gap-3 px-8 py-4 text-parchment sm:px-12">
                <span className="portal-label">UNLOCK THE ARCHIVE</span>
                <span className="portal-arrow" aria-hidden="true">→</span>
              </Link>
            </span>
            <p className="portal-clue mt-4 font-mono text-[10px] tracking-[0.42em]">— TAP TO DISCOVER —</p>
            <nav className="hero-cats mt-9" aria-label="Relic categories">
              {[
                { label: "LIGHTER SHELLS", wing: "flame" as const, icon: "M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" },
                { label: "RING HOLDERS", wing: "catchalls" as const, icon: "M2 12 Q12 4 22 12 Q12 20 2 12 M12 9.5 a2.5 2.5 0 1 0 0.01 0" },
                { label: "ASH TRAYS", wing: "catchalls" as const, icon: "M12 4 L21 20 L3 20 Z M12 11 L16.5 20 L7.5 20 Z" },
                { label: "INCENSE HOLDERS", wing: "smoke-rituals" as const, icon: "M12 12 m-2 0 a2 2 0 1 1 4 0 a4.5 4.5 0 1 1 -9 0 a7 7 0 1 1 14 0" },
                { label: "JARS & MORE", wing: "vessels" as const, icon: "M5 4 L19 20 M19 4 L5 20 M5 4 h4 M19 4 h-4" },
              ].map((cat) => (
                <Link key={cat.label} to="/archive" search={{ wing: cat.wing }} className="hero-cat">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={cat.icon} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /></svg>
                  <span>{cat.label}</span>
                </Link>
              ))}
            </nav>
        </SectionHeader>

        <section id="roll" className="archive-anchor border-b border-forest bg-bg">
          <Roll relics={byNumber(relics)} />
        </section>

        <section id="recovered" className="archive-anchor mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="on-swirl">
            <p className="font-mono text-xs tracking-widest text-gold">01</p>
            <h2 className="mt-2 font-serif text-3xl tracking-wide text-parchment sm:text-4xl">Recently recovered</h2>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {recovered.map((relic) => (
              <li key={relic.id}>
                <RelicCard relic={relic} />
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-10 sm:px-6 lg:grid-cols-2">
          <SectionHeader slot={{ ...headers.story, eyebrow: undefined }} variant="compact" />
          <div className="on-swirl">
            <p className="font-mono text-xs tracking-widest text-gold">THE ARCHIVE</p>
            <p className="mt-4 font-serif text-2xl leading-snug text-parchment sm:text-3xl">
              Some things are made. Some things are recovered. Some things should have stayed buried.
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-fg">
              Handmade in Kochi by DBG and Paru. Air-dry clay, one of one. The cracks stay.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="on-swirl">
            <p className="font-mono text-xs tracking-widest text-gold">ONE OF ONE</p>
            <h2 className="mt-2 font-serif text-3xl tracking-wide text-parchment sm:text-4xl">One of one</h2>
          </div>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {singles.map((relic) => (
              <li key={relic.id}>
                <RelicCard relic={relic} />
              </li>
            ))}
          </ul>
        </section>

        <Link to="/archive" className="block border-t border-forest bg-bg">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
            <p className="font-mono text-xs tracking-widest text-gold">ARCHIVE</p>
            <h2 className="mt-3 font-serif text-4xl tracking-wide text-parchment sm:text-5xl">ARCHIVE</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-fg">
              A collection of recovered objects, handmade artifacts and unusual relics.
            </p>
            <span className="mt-6 inline-flex min-h-11 items-center bg-blood px-5 font-mono text-xs tracking-widest text-parchment">
              UNLOCK THE ARCHIVE →
            </span>
          </div>
        </Link>

        <section id="dispatch" className="border-t border-forest bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <p className="font-mono text-xs tracking-widest text-gold">ARCHIVE DISPATCH</p>
            <h2 className="mt-3 max-w-lg font-serif text-3xl leading-tight text-parchment">New recoveries leave Kochi in small numbers.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-fg">
              There is no mailing list on this archive. The objects are the dispatch. Claim one here — secure checkout via Razorpay, UPI, cards, netbanking. Or settle it with the makers on WhatsApp.
            </p>
            <Link to="/archive" className="mt-6 inline-flex min-h-11 items-center border border-gold px-5 font-mono text-xs tracking-widest text-parchment">
              OPEN THE FULL ARCHIVE
            </Link>
          </div>
        </section>
      </main>
      <PolicySection />
      <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <Radio />
      </div>
      <footer className="on-swirl mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <p className="font-mono text-xs text-muted">DBG × PARU · KOCHI</p>
          <a href="#faq" className="inline-flex min-h-11 items-center font-mono text-xs tracking-widest text-gold">SHIPPING · DAMAGE · CARE · CUSTOM</a>
          <a href="https://www.instagram.com/mudrelics.in" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-mono text-xs tracking-widest text-gold">@MUDRELICS.IN</a>
        </div>
        <div className="mt-6 max-w-md border-t border-forest pt-6">
          <p className="text-sm leading-relaxed text-fg">Found something you like? Speak directly to us on WhatsApp.</p>
          <WhatsAppChatLink className="mt-4" />
        </div>
      </footer>
    </div>
  );
}
