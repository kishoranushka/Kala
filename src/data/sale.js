/* KALA — the shop-wide sale, switched by environment variables (one source for the site, the API and the SEO build).

     VITE_SALE_ON       "true" turns the sale on. Anything else (or missing) = no sale: no banners, no struck-out prices,
                        and the checkout charges full price.
     VITE_SALE_PERCENT  discount in percent, 1–90 (default 50)
     VITE_SALE_ENDS     optional end, ISO date-time, e.g. 2026-11-30T23:59:59+05:30. After it the sale switches off by itself.
     VITE_SALE_NAME     optional label (default "Launch sale")
     VITE_SALE_REASON   optional opening of the home banner sentence (default "To celebrate the launch of KALA"),
                        e.g. "For Christmas and the New Year"
     VITE_SALE_WORKS    optional painting ids, comma-separated (e.g. "christmas-edition"): only these are discounted.
                        Missing/empty = every painting you can buy online.
     VITE_SALE_SCOPE    what is on sale, for banners when VITE_SALE_WORKS is set (e.g. "the Christmas Edition");
                        default "selected originals"
     VITE_SALE_LINK     optional site path the sale banners open (e.g. "/collections/christmas")

   Set them in .env.local for local work and in Vercel → Settings → Environment Variables for the live site.
   The site reads them at build time, so after changing them in Vercel, redeploy. The API (/api/order) uses the
   same values, so what the page shows is what Razorpay charges.

   Plain JS on purpose: imported by the browser (Vite), the Vercel functions and the Node build scripts. */

/* Vite swaps import.meta.env for the VITE_* values in the browser; in Node it is undefined and process.env is used */
const viteEnv = import.meta.env || {};
const nodeEnv = typeof process !== 'undefined' && process.env ? process.env : {};
const env = (key) => String(viteEnv[key] ?? nodeEnv[key] ?? '').trim();

const percent = Math.min(90, Math.max(1, Math.round(Number(env('VITE_SALE_PERCENT')) || 50)));
const endsAt = env('VITE_SALE_ENDS') ? Date.parse(env('VITE_SALE_ENDS')) : NaN;
const only = env('VITE_SALE_WORKS')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

export const SALE = {
  enabled: /^(true|1|yes|on)$/i.test(env('VITE_SALE_ON')),
  percent,
  name: env('VITE_SALE_NAME') || 'Launch sale',
  reason: env('VITE_SALE_REASON') || 'To celebrate the launch of KALA',
  endsAt: Number.isFinite(endsAt) ? endsAt : null,
  /* null = the whole shop; else only these painting ids */
  only: only.length ? only : null,
};
/* "every available original" / "the Christmas Edition", for banners */
SALE.scope = SALE.only ? env('VITE_SALE_SCOPE') || 'selected originals' : 'every available original';
/* where the sale banners link: VITE_SALE_LINK (a site path, e.g. "/collections/christmas"), else the painting itself
   when the sale is on just one, else the shop */
const link = env('VITE_SALE_LINK');
SALE.link = /^\/[a-z0-9/?=&-]*$/i.test(link) ? link : SALE.only?.length === 1 ? `/artwork/${SALE.only[0]}` : '/shop?available';

/* is the sale running right now? */
export const saleActive = (now = Date.now()) => SALE.enabled && (SALE.endsAt === null || now < SALE.endsAt);

/* does the sale cover this painting? */
export const saleCovers = (id) => SALE.only === null || SALE.only.includes(String(id ?? '').toLowerCase());

/* "₹ 12,000" / "3499" → rupees (0 if no price is set) */
export const rupeesOf = (price) => Number(String(price ?? '').replace(/[^\d.]/g, '')) || 0;

/* what a full price costs today (whole rupees) for painting `id`; prints (`print` true) are never on sale */
export const discounted = (full, now = Date.now(), id, print = false) =>
  !print && saleActive(now) && saleCovers(id) && full >= 1 ? Math.max(1, Math.round((full * (100 - SALE.percent)) / 100)) : full;

/* "30 November" in India time, for banners */
export const saleEndsLabel = () =>
  SALE.endsAt === null ? null : new Date(SALE.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
