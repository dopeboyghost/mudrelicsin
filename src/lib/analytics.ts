// Env-gated GA4 + Meta pixel. Inactive until IDs are set at build time:
// VITE_GA4_ID (e.g. G-XXXXXXX) and VITE_META_PIXEL_ID in Cloudflare build vars.
const ga4Id = import.meta.env.VITE_GA4_ID as string | undefined;
const pixelId = import.meta.env.VITE_META_PIXEL_ID as string | undefined;

export function analyticsScripts() {
  const scripts: Array<{ src?: string; async?: boolean; children?: string }> = [];
  if (ga4Id) {
    scripts.push({ src: `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`, async: true });
    scripts.push({
      children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4Id}',{send_page_view:false});`,
    });
  }
  if (pixelId) {
    scripts.push({
      children: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');`,
    });
  }
  return scripts;
}

export type TrackItem = {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  item_list_id?: string;
  item_list_name?: string;
  index?: number;
  price?: number;
  quantity: number;
};

export type TrackParams = {
  currency?: string;
  value?: number;
  transaction_id?: string;
  shipping?: number;
  tax?: number;
  item_list_id?: string;
  item_list_name?: string;
  placement?: string;
  page_path?: string;
  page_location?: string;
  page_title?: string;
  items?: TrackItem[];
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
    const metaParams = {
      currency: params.currency,
      value: params.value,
      content_ids: params.items?.map((i) => i.item_id),
      content_type: "product",
      placement: params.placement,
    };
    // eventID lets Meta deduplicate a repeated Purchase for the same order.
    if (event === "purchase" && params.transaction_id) {
      w.fbq?.("track", mapped, metaParams, { eventID: params.transaction_id });
    } else {
      w.fbq?.("track", mapped, metaParams);
    }
  }
}

/** Fire an event at most once per browser session for the given key. */
export function trackOnce(key: string, event: string, params: TrackParams = {}) {
  if (typeof window === "undefined") return false;
  try {
    const storageKey = `mudrelics:analytics:${key}`;
    if (window.sessionStorage.getItem(storageKey)) return false;
    window.sessionStorage.setItem(storageKey, "1");
  } catch {
    // Storage unavailable (private mode etc.) — still send the event once here.
  }
  track(event, params);
  return true;
}

/** Manual SPA page_view. GA4 config disables its automatic page_view and the
 *  Meta pixel no longer fires PageView on load, so this is the single source
 *  for both initial load and client-side route changes. Note: disable GA4
 *  Enhanced Measurement "page changes based on browser history events" in the
 *  GA4 admin to avoid duplicates. */
export function trackPageView(path: string) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  };
  w.gtag?.("event", "page_view", {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
  w.fbq?.("track", "PageView");
}
