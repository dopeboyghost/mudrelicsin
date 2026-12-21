// Env-gated GA4 + Meta pixel. Inactive until IDs are set at build time:
// VITE_GA4_ID (e.g. G-XXXXXXX) and VITE_META_PIXEL_ID in Cloudflare build vars.
const ga4Id = import.meta.env.VITE_GA4_ID as string | undefined;
const pixelId = import.meta.env.VITE_META_PIXEL_ID as string | undefined;

export function analyticsScripts() {
  const scripts: Array<{ src?: string; async?: boolean; children?: string }> = [];
  if (ga4Id) {
    scripts.push({ src: `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`, async: true });
    scripts.push({
      children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4Id}');`,
    });
  }
  if (pixelId) {
    scripts.push({
      children: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`,
    });
  }
  return scripts;
}

type TrackParams = {
  currency?: string;
  value?: number;
  transaction_id?: string;
  items?: Array<{ item_id: string; item_name: string; price?: number; quantity: number }>;
};

const metaEvent: Record<string, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
  whatsapp_click: "Contact",
};

export function track(event: string, params: TrackParams = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  };
  w.gtag?.("event", event, params);
  const mapped = metaEvent[event];
  if (mapped) {
    w.fbq?.("track", mapped, {
      currency: params.currency,
      value: params.value,
      content_ids: params.items?.map((i) => i.item_id),
      content_type: "product",
    });
  }
}
