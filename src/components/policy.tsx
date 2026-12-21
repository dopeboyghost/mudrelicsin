const entries: { title: string; body: string[] }[] = [
  {
    title: "SHIPPING",
    body: [
      "Free shipping across India till Dec 31, 2026 — every relic, no minimum. From Jan 1: ₹99 flat, free above ₹1,499.",
      "Dispatched from Kochi in 3–5 days. Every piece is packed by the makers, like it matters — because there is only one.",
    ],
  },
  {
    title: "DAMAGE-ON-ARRIVAL GUARANTEE",
    body: [
      "Every MUD RELIC is handmade, individually crafted and carefully packed.",
      "If your artifact arrives damaged, contact us within 48 hours of delivery with photographs of the item and its packaging.",
      "Depending on availability and the nature of the damage, we'll arrange a replacement, full refund or repair in consultation with you.",
      "We take responsibility for verified damage during transit.",
      "Every relic deserves to reach its rightful keeper intact.",
    ],
  },
  {
    title: "CARE",
    body: [
      "Handmade air-dry clay, sealed against light moisture. The cracks stay — that is the artifact, not a flaw.",
      "Wipe with a dry cloth. Handle with care. Keep it out of soaking water and rough drops, and it will outlive the story you tell about it.",
    ],
  },
  {
    title: "CUSTOM WORK",
    body: [
      "Custom relics start with a DM. 50% advance to begin, 2–3 weeks to make.",
      "One of one, like everything here. No two come out the same.",
    ],
  },
  {
    title: "PAYMENT",
    body: [
      "Secure checkout via Razorpay — UPI, cards, netbanking.",
      "Prefer to settle it with the makers? WhatsApp us. Either way, nothing is yours until it is claimed.",
    ],
  },
];

export function PolicySection() {
  return (
    <section id="faq" className="archive-anchor mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs tracking-[0.22em] text-gold">BEFORE YOU CLAIM ONE</p>
      <h2 className="mt-2 font-display text-4xl leading-none tracking-wide text-parchment sm:text-5xl">THE TERMS OF THE FIND</h2>
      <div className="mt-8 divide-y divide-[rgba(85,232,255,0.35)] border-y border-[rgba(85,232,255,0.35)]">
        {entries.map((entry) => (
          <details key={entry.title} className="group py-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-mono text-xs tracking-widest text-parchment">
              {entry.title}
              <span aria-hidden="true" className="text-gold">+</span>
            </summary>
            <div className="mt-3 space-y-3">
              {entry.body.map((paragraph) => (
                <p key={paragraph} className="max-w-xl text-sm leading-relaxed text-fg">
                  {paragraph}
                </p>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
