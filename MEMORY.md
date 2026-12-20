# KALA — Project Memory

> Running log of work done, current state, and what's next. Read at the start of every session (auto-loaded via `CLAUDE.md`); update at the end of every session. Keep it short — this is a handoff note, not documentation (structure/how-to lives in `README.md`).

## Snapshot (last updated 2026-11-15)

- **What:** KALA by Anushka Kishor — paintings, mandalas, wall murals, painted wearables. Faithful React port of the artist's own design canvas.
- **Design source of truth:** Claude Design canvas https://claude.ai/artifact/H27WqPukwCvbTamhj7wZ6J. Live design = beige "Homepage 2" (`project/Home2.dc.html` + `home.css`, `home-beige.css`, `site.css`) and the inner `*.dc.html` pages. `Main.dc.html` (indigo/Fraunces) is an unused alternate. Re-read the canvas when design questions come up — don't guess.
- **Stack:** Vite 6 + React 18 (JSX) + Tailwind CSS v4 + React Router 6 + GSAP 3 / ScrollTrigger.
- **Deploy:** Vercel project `kala` (`.vercel/` gitignored); pushing `main` to github.com/kishoranushka/Kala auto-deploys. Production: https://kala.anushkakishor.in
- **Status (2026-11-15):** All work committed + pushed (`fd0f6e2`), production Ready. Catalogue lives in Supabase and is edited at `/admin` (password login; saves trigger a Vercel deploy hook to refresh SEO pages). Payment flow live except Razorpay webhook + test purchase. Web3Forms key still empty → forms error until it's added.

## Done

### 2026-10-29 — Initial port (`55fd81d`)
- Vite/React/Tailwind v4 project, all pages, full GSAP motion system (data-attribute hooks), cart (was "bag") context, Vercel config.

### 2026-11-01 — Session continuity
- `MEMORY.md`, `CLAUDE.md` (auto-loads memory), `/wrap-up` command. Pushed.

### 2026-11-01 — Beige redesign port (`4ac1db2` … `85483e1`, pushed)
- **Theme:** role-named tokens at top of `src/styles/index.css` (primary, secondary, page, surface, mat, soft, muted, link…, `--radius-ui` 6px, fonts). Palette classes codemodded across src. Remaining hex only in illustration paint constants (HomeMandalas, FlowerGlyph tints) + shadows.
- **Chrome:** header (wordmark + "by Anushka Kishor", nav Shop/Commission/Wall murals/The Artist/Contact, cart icon → /order), footer, menu (adds Wearables `/#wearables`), progress ring; gentle (curtain-free) home opening (`handle.gentle`).
- **Data:** 10 new works, `PHOTOS`, `REELS` in `works.js`; real email/Instagram/YouTube in `site.js`. 25 new images in `src/assets/images/`.
- **Pages:** Home rebuilt (8 sections); new `/walls`; Shop, Collections, Archive new layouts; Artwork, Collection, Artist, Commission, Contact, Order updated.
- **Shared components:** `PageTop`, `SectionHead`/`ArrowLink`/`Chips`, `CtaBand`, `Mat`, `ShopCard`, `CartButton`, `FlowerGlyph`.
- **Removed:** films/videos (not in new canvas), `Film.jsx`, `FILMS`, old artist portrait, `PageIntro`, `CommissionBand`, old home sections.
- README rewritten (theming table, routes, structure).

### 2026-11-02 — Mobile motion + image loading (uncommitted)
- **Images:** all 40 JPGs → WebP (≤1400px, q72) via `scripts/optimize-images.mjs` (sharp devDep); 9.9 MB → 4.4 MB. Imports in `works.js` now `.webp`; JPGs deleted (still in git history). `loading="lazy"` everywhere except above-the-fold (hero piece has `fetchpriority="high"`).
- **Motion (`createMotion.js`):** small screens (<1024px) get ~0.7× durations, smaller offsets, reveals start at `top 97%`, softer inner zoom (1.1), arrival timeline ×1.25, curtain ×1.35 (`quick`). `data-spin` tweens pause off-screen (skipped for fixed layers, e.g. menu) and, on touch, during scroll. Marquee: no skew + lower speed-up on touch. ScrollTrigger re-measures after lazy image loads.

### 2026-11-10 — Forms emailed via Web3Forms (uncommitted)
- `src/utils/sendForm.js` posts to api.web3forms.com; key = `FORM_ACCESS_KEY` in `src/data/site.js` (or `VITE_WEB3FORMS_KEY`). `useFormFlow(validate, send)` is now async (sending/failed/done). Commission, Contact, Order send real emails (reply-to = visitor); honeypot `botcheck`; error Notice on failure. "Not connected" notices removed from `FormSuccess`. Reference images aren't uploaded (Web3Forms free plan) — UI says they'll be requested by email.

### 2026-11-11 — Local painting editor (uncommitted)
- Paintings + collections moved from `works.js` into `src/data/works.json` (images by file name, resolved via `import.meta.glob`; status normalised so "Sold"/"Inquiry Only" work). PHOTOS/REELS/STUDIO stay in `works.js`.
- `npm run admin` → `/__admin`: Vite dev-only plugin `scripts/admin/plugin.mjs` + page `scripts/admin/index.html`. Edit/add paintings, upload photos (sharp → WebP ≤1400px), click-to-place close-ups. Server validates; blocks deleting ids referenced in `src/` or collection leads. Not in `dist`.

### 2026-11-11 — Company logo (uncommitted)
- `brand/`: logo set built from the curtain (transition) mandala in `Curtain.jsx` + "KALA" wordmark: dark/beige squares, 1920×1080 banner, stacked & horizontal (transparent), mark PNG/SVG, profile pic. Rendered via Edge headless (squares laid out ≥512 css px, since Edge's min window is ~500). Older favicon-mandala set in `brand/old-favicon-mandala/`.

### 2026-11-11 — Shiprocket (uncommitted, untested with real credentials)
- `api/order.js` (Vercel function) + `api/_lib/shiprocket.js`: validates, re-prices from `works.json` (only `available` works), creates Shiprocket adhoc order (Prepaid, pickup = env, channel looked up by name "Kala" via `/channels`). Parcel from per-work `ship` {weight,length,breadth,height} or default 1 kg 50×40×6. Order ref `KALA-<base36>`.
- Order page: ship → `/api/order` then Web3Forms email (always; includes Shiprocket result or "add by hand"). Phone (10-digit) + state required for shipping. Collect/international skip Shiprocket.
- `scripts/dev-api.mjs` runs `/api/*` under `vite` dev (loads `.env.local`). `vercel.json` rewrite now excludes `/api/`. Editor has "Shipping box" fields.
- Env (Vercel + `.env.local`): SHIPROCKET_EMAIL, SHIPROCKET_PASSWORD (API user), SHIPROCKET_PICKUP_LOCATION; optional SHIPROCKET_CHANNEL_NAME/ID.

### 2026-11-11 — Razorpay + Supabase checkout, order tracking, no studio (uncommitted, NOT deployed)
- Order flow is now pay-online: `/api/order` (validate, price from works.json, hold works 20 min via Supabase rpc `hold_works`, Razorpay order) → Razorpay Checkout (UPI QR first) → `/api/verify` or `/api/razorpay-webhook` → `_lib/finalize.js` (claim pending→paid once, `sell_works`, Shiprocket, Resend emails). `replaces` lets a buyer restart their own checkout; late payment on an abandoned checkout is honoured + flagged (no 2nd Shiprocket order if all works clashed).
- `/api/availability` → `src/data/liveStatus.js` marks online-sold works Sold before first render (1.5 s timeout). `/track` page + `/api/track` (ref + email). Footer link "Track an order".
- Schema in `supabase/schema.sql` (orders, holds, RLS on, no policies). DB via REST, no SDK. Emails: Resend optional; without it the browser sends the artist alert via Web3Forms.
- Buyable = available AND price ≥ ₹1 (Ganesha, Vitthal, Happy Cat have no real price → hidden from order page). Shipping free, India only (abroad → Contact).
- Studio removed: no "collect from studio"; "Studio" labels → "Based in"; "studio updates" → "updates on new work"; Artist page eyebrow "The work as a landscape"; shop "works in all". Client spaces ("schools, studios" for murals) kept.
- Tested with a mocked Supabase/Razorpay/Shiprocket/Resend (scratchpad paytest.mjs): all flows OK. SQL itself not run yet.

### 2026-11-11 — SEO + LLM files (uncommitted)
- `src/seo/copy.json` (hand-written titles/descriptions for all pages, 5 collections, 21 paintings), `src/seo/meta.js` (shared browser/Node: meta, canonical, OG/Twitter, robots, JSON-LD graph), `src/seo/useSeo.js` (replaces the old `document.title` effect in SiteLayout).
- `npm run build` = vite build + `scripts/seo/build.mjs`: `dist/<route>.html` per route (36) with head + hidden `#seo-static` text, `sitemap.xml`, `llms.txt`, `llms-full.txt`. `vercel.json`: `cleanUrls`, `trailingSlash:false`, noindex header on /order, /track.
- `npm run og` (`scripts/seo/og.mjs`): Edge-rendered 1200×630 cards → `public/og/` (36: every route has its own) + icons (favicon-32, 192, 512, maskable, apple-touch). `public/robots.txt`, `site.webmanifest`. README has an SEO section.

### 2026-11-11 — Security / cart / error-handling audit (uncommitted)
- **API:** all outbound calls time out (`timedFetch`, 8 s); JSON answers `no-store`; body cap 64 KB; order ids use crypto random; `/api/order` rate-limited (8 checkouts/15 min per hashed IP stored as `customer.client`, 6 per email → 429); empty/unknown/sold/unpriced works → 409 with `taken` ids; holds released on any failure after insert; `/api/verify` + `/api/track` return `lost` (works another order sold first) via `db.lostWorks`; `/api/track` is POST (GET kept for old links); Shiprocket `track_url` only http(s); webhook 503 (Razorpay retries) when DB not configured, flags underpayment. Customer email names lost works; its track link no longer carries the email.
- **Cart:** `BagContext` → localStorage + cross-tab `storage` sync, every change sanitised (known + `isBuyable` only), `dropped` titles shown in drawer / order page. Unpriced "available" works (Ganesha…) can't be added to cart → "Price on request" + Ask About This Work.
- **Order page:** guards empty cart on every step; 409 removes taken works and keeps going; 422 maps to fields on step 2; checkout reuse capped at 15 min; verify retried 3×; Web3Forms fallback alert not awaited (keepalive) and flagged "check payment in Razorpay" when unconfirmed; edit/ack disabled while paying; done screen explains lost works; track link passes email in router state.
- **Forms:** `sendForm` 20 s timeout + error codes; `useFormFlow` returns `failMessage` (says "form isn't connected yet" when the Web3Forms key is missing). EMAIL_PATTERN = server rule.
- **Other:** `SmartLink` never renders `javascript:`/`data:` links; `vercel.json` security headers (nosniff, DENY framing, HSTS, referrer, permissions); dev editor `/__admin` POSTs require same-origin localhost + JSON (was CSRF-able).
- Mocked API test (20 checks) in that session's scratchpad `apitest.mjs`: all pass.

### 2026-11-11 — Policy pages (uncommitted)
- `/shipping`, `/returns`, `/terms`, `/privacy`, `/cookies`: one `PolicyPage.jsx`, text in `src/data/policies.js` (plain JS, also read by the SEO build → full text in `#seo-static`; `UPDATED` date). Footer legal links live (`LEGAL_LINKS` objects) + "Cookies"; footer year now dynamic.
- Policy decisions (user, 2026-11-11): all sales final from confirmation (payment success): no cancellation/return/refund. Refund only for duplicate charge, painting can't be sent (sold at same moment / damaged before dispatch), clear pricing error, started within 7 working days. Transit damage: report within 48 h with unboxing video → repair or replacement, no refund. Dispatch within 7 working days. Location = "India" only (courts in India); `CONTACT.location` = 'India'. Grievance officer = Anushka, email.
- Checkout ack checkbox now agrees to Terms + Returns (links open new tab). Artwork page Shipping/Returns disclosures filled. Offer JSON-LD has `MerchantReturnNotPermitted`.
- If data handling changes (new service, analytics, storage), update `policies.js` (privacy/cookies) and `UPDATED`.

### 2026-11-12 — Placeholder copy replaced (uncommitted)
- Every `[…]` placeholder replaced with first-person copy built only from facts already on the site: 21 painting notes + 5 collection intros (`works.json`), Artist page (bio, method, two practices, milestones 2019/2020/2022/2026, personal note), home Meet/Walls/Wearables, Walls page, Contact FAQ, artwork "Framing & care", reel titles, commission budgets (Under ₹5k / 5–15k / 15–40k / 40k+).
- `₹ 00,000` prices → empty (shows "Price on request"); mural sizes → "Site-specific". Krishna and Radha still priced `₹ 2` (test price).
- **Artist to check:** budget ranges, "I travel for walls across India" (Walls pages, FAQ, travel in quote), "usually over a few days" per wall, milestone years, invented reel titles.

### 2026-11-12 — Launch sale, switched by env (uncommitted)
- `src/data/sale.js` (shared by browser, API, SEO build): `VITE_SALE_ON` (true = on; anything else = no sale anywhere), `VITE_SALE_PERCENT` (default 50), optional `VITE_SALE_ENDS` (ISO; turns itself off after), `VITE_SALE_NAME` ("Launch sale"). In `.env.local`; must also be set in Vercel + redeploy.
- `payValue(w)` / `onSale(w)` in works.js; `/api/order` charges `discounted()` and stores `full` on order lines → emails show struck-out full price. Shiprocket gets the sale price.
- UI: `components/art/Price.jsx` (`SalePrice` = sale price in `text-sale` + struck full price + "50% off" pill; `SaleTag` corner pill), used on ShopCard, ArtworkCard/ArtLink, artwork page (+ savings note), cart drawer (now shows real subtotal + saving), order choose step + summary (Subtotal struck / discount line / Total), archive. `SaleBar` above header on all pages; home `SaleSection` after hero; hero pill → sale link; shop callout + `/shop?available` opens filtered; buyable works sort first. Theme tokens `sale`, `sale-on-dark`, `sale-wash`. JSON-LD Offer uses sale price + `StrikethroughPrice`; Terms mention sale prices.
- User asked to inflate only the displayed "original" price (×1.5) before discounting — declined (fake reference price = misleading under Indian consumer law / Google policy). Instead, at the user's request, the real prices in works.json were raised ×1.5 (₹2,000 → ₹3,000 etc., all "₹ x,xxx" format). This is only honest if those prices are actually charged after the sale, so set `VITE_SALE_ENDS`.
- Cart page (/order step 1) = `CartStep`: only works in the cart (rows with SalePrice + Remove), phone-only `Totals` under it, summary card hidden on phones/without item list on step 1; `Recommendations` (4 buyable ShopCards) after the section, last on every screen size. Shorter intro on phones. ShopCard status + sale pills share one wrapping row (no overlap at 360px).

### 2026-11-12 — Responsive forms (uncommitted)
- Cause of the phone overflow on /order and /artwork: `grid grid-cols-12 gap-x-8` = 11×32px of gaps (352px), wider than a phone → now `max-lg:grid-cols-1` (artwork-page 360px overflow fixed by this).
- `Fields.jsx`: all grids use `minmax(0,…)`; Field/inputs `min-w-0`; form Select is `w-full` and 16px on phones (no iOS zoom); FieldRow three → city full width, then state + PIN on phones; compact ChoiceCards on phones; new `SUBMIT_ROW` (full-width button on phones). Order NAV_ROW: full-width next button with back link under it on phones. Long emails wrap (Notice, FormSuccess, review `dl`). Styled file input. Form panels `px-5` on phones. Header gap shrinks on phones (overflowed at 320px).
- Verified in headless Edge at 320/360/390/768/1024 (commission, contact, order details with errors, track, artwork, home): no element past the viewport edge.
- "Track order" (/track) added as 6th `NAV_LINKS` item (header + menu, `MENU_LINKS` uses `NAV_LINKS[5]`); route handle `nav: 'track'`. Nav links `whitespace-nowrap`; gaps shrink at ≤1000/≤960px so 6 links fit from 901px (measured 901–1440).
- "Archived" no longer shown: `statusLabel(w)` → murals "Painted on a wall", others "Private collection", or a per-work `badge` in works.json. `StatusBadge` takes `work`. User wanted archived works to look bought for social proof — declined labelling unsold work "Sold"/"Collected"; only truthful labels (Om, Flute and Veena are the real Sold ones).

### 2026-11-12 — Shop page mobile: paintings first (uncommitted)
- User asked for this change: on phones (<640px) the Shop intro is just breadcrumbs, title (38px) and a compact sale line. Eyebrow, lead and stats are hidden there, and the 3 "featured" thumbnails are hidden below 1024px. Less padding above the grid. Paintings show on the first screen at 390px. Desktop is unchanged.
- Artwork page mobile (<1024px): `MobileBar` in ArtworkPage.jsx is now shown for every work with its main action (Add to Cart / View Cart / Ask About It / Commission Similar / Enquire / Commission a Wall). `body.has-action-bar` pads the footer. ProgressMandala `raised` was being overridden by `max-sm:bottom-4` (it covered the bar's button); it now sits at bottom 88px.
- Phone overflow check (390px iframe, all routes): no page scrolls sideways. To re-run, put a helper iframe page in `dist/` and point Edge `--dump-dom` at it.

### 2026-11-12 — Mobile motion fixed + sticky sale bar (uncommitted)
- **Root cause, phones had no motion at all:** `gsap.matchMedia().add({desktop, reduce, fine}, fn)` only runs `fn` when at least one condition matches; on a phone none did. Added `any: 'all'` condition in `createMotion.js`. Verified via CDP-driven Edge (iPhone UA, touch, 390px): intro, reveals, words, staggers all animate.
- Cards with CSS `transition` on transform (PathCard) got stuck at `translateY(20px)`: `ScrollTrigger.refresh()` read the half-done CSS transition as the end state. `hush()` turns CSS transitions off until the entrance ends; cap/stagger/reveal-art tweens now `clearProps` (incl. `translate`, which GSAP set to none and killed Tailwind hover lifts).
- Crawler regex no longer matches in-app browsers (Pinterest app, DuckDuckGo browser…); real bots still caught by `bot`.
- Sale bar + header share one sticky wrapper in `SiteLayout` (bar pinned; header still hides on scroll-down, behind the bar). `SaleBar` sets `--sale-h` on `<html>`; shop filter bar, artwork/order/policy sticky asides offset by it.
- Sweep (all main routes, 390px + 1440px): nothing left hidden/clipped/shifted after scrolling. Probe scripts were in that session's scratchpad (`mobtest.mjs*`).

### 2026-11-12 — 8 new paintings + Contact portrait (uncommitted)
- New works in works.json (plates 22–29, all `available`): risingmandala, cactus, ganeshablue, dragonfly, devilotus, shiva, ganeshacolour, buddhagreen. Photos perspective-corrected + cropped to the painted area (paper border/bubble wrap/frame removed), Shiva rotated upright; WebP in `src/assets/images/`. OG cards made. img23 = same painting as img25 (Buddha in Green) — only img25 used.
- Contact image → `PHOTOS.cutout` (`artist-white-top-cutout.webp`): the old white-top photo with background removed (transparent WebP, bottom fades out), no card — no aspect box/rounded/shadow/bg, sits straight on the page (`data-intro-img` circle reveal kept). Made with rembg (isnet + human-seg masks) in a scratchpad venv, not in repo. User rejected a line-art "nest" version (card look) — don't put the artist photo back in a card here.
- **Artist to fill:** prices for devilotus, shiva, ganeshacolour, buddhagreen (show "Price on request" until set); sizes (guessed A4/"Custom"); missing years; mediums are guesses (mandala/cactus "Ink and colour").

### 2026-11-12 — Brand SEO + Q&A (uncommitted)
- `src/data/faq.js` (plain JS): HOME_FAQ (what is KALA / what "Kala" means / who is Anushka Kishor / where to buy / commissions / no prints), SHOP_FAQ (originals, payment, shipping, returns), CONTACT_FAQ (moved from ContactPage). Rendered by new `components/sections/FaqSection.jsx` (same look as the old Contact block) on Home (after Meet), Shop (before CtaBand), Contact. Same text → FAQPage JSON-LD (`meta.js`), `#seo-static`, and llms.txt. Keep Q&A visible: schema must match the page.
- `copy.json` site: `aliases` (Kala, Kala by Anushka…), `artistAliases` (handles), `keywords` → Org/WebSite `alternateName`, Org `keywords`/`slogan`, Person given/family name, jobTitle list, `brand`. Brand name now leads home/shop/walls/commission/artist descriptions. Copy + OG cards for the 8 new paintings (risingmandala … buddhagreen).
- IndexNow: key file `public/046dc7b6709a8f1aff26d4806e698522.txt`; `npm run indexnow` (after deploy) pings Bing/Yandex with every sitemap URL, or `-- /path …` for some.

### 2026-11-12 — Instagram handle → @kala.anushkakishor.in (uncommitted)
- `site.js` (instagram, instagramHandle, reels), `REEL_URL` in works.js, faq.js, policies.js (credit line), copy.json `sameAs` (old `chaotic_kishor` kept in `artistAliases`). Commission page handle wraps on phones.
- Home reels → 6 real reels (links from the artist). Covers = the reel's poster still, taken from the public embed page `instagram.com/reel/<code>/embed/captioned/` (works without login; profile/reels listing doesn't) → `src/assets/images/reel-*.webp` (Minion trimmed of white letterbox). Titles from captions, tidied. To add a reel: get its link from the artist, same embed trick.

### 2026-11-12 — Contact page: form first (uncommitted)
- User asked for this change: the artist photo is removed from Contact, and the message form now sits in the hero, on the right on desktop (`lg:row-[1/span_2]`). The intro and the Email/Instagram/YouTube/Based-in list are on the left. On phones the order is intro → form → ways list, so the form shows on the first screen. The "Looking for something specific?" cards are now their own row of 3 under the hero (stacked on screens <1024px). `PHOTOS.cutout` is no longer used anywhere.
- "Say hello." heading: no wrapping (the "." used to drop to its own line); smaller sizes (`clamp(56px,17vw,150px)`, lg `clamp(88px,9.5vw,160px)`); its `.lm` masks get `pb/-mb-[.26em]` so the "y" descender isn't clipped (default mask leaves only .1em).
- Home Wearables: the line mandala was drawn over the 3 jacket photos on phones (the photo grid had no stacking) → grid now `relative z-1`. Rule: any content next to a `PageMandala` needs `relative z-1`, or the absolute mandala paints over it.

### 2026-11-12 — Vercel NOT_FOUND / error pages fixed (`f6d0c30`, deployed)
- **Root cause:** since `cleanUrls` was added (`29f4430`), the SPA rewrite to `/index.html` never resolved → any URL that wasn't pre-rendered (`/artwork`, `/artwork/Shiva`, old/mistyped links) got Vercel's raw NOT_FOUND. Rewrite removed; SEO build now writes `dist/404.html` (app shell, noindex) which Vercel serves with status 404 → app boots and the router redirects. `vercel.json` redirects `/artwork` → `/shop` (router too).
- Root route `errorElement` = `components/layout/RouteError.jsx` (friendly page, no motion). Stale-deploy chunk errors (`vite:preloadError` in main.jsx + error-message match) reload once (30 s sessionStorage guard).
- Artwork/collection ids are case-insensitive (redirect to the lowercase URL).
- Verified: every painting renders without errors in headless Edge; missing chunk → friendly page; preview deploy `kala-dog1blq5j…` → `/foo` serves shell, `/artwork/Shiva` 404+shell, `/artwork` 307.

### 2026-11-13 — Missing reel covers (uncommitted)
- Commit `b54a51b` had deleted `reel-taping-wall`, `reel-mandala-wall`, `reel-bicycle` .webp while `works.js` still used them → 3 blank cards in the home Instagram section. Restored from `5327f36`. Instagram's embed page no longer gives the poster to a plain HTTP fetch (it needs a real browser now).

### 2026-11-14 — Online admin panel + catalogue in Supabase (`fa38f44`, live 2026-11-15)
- User choices: data in DB (Supabase tables `works`/`collections`, photos in public Storage bucket `paintings`), site shows changes instantly + Vercel deploy hook rebuilds SEO, password login, phone-first, photo auto-crop/straighten with manual adjust.
- `/admin` = `admin.html` (2nd Vite entry) + `src/admin/{main.js,photo.js,admin.css}` (vanilla JS). API = one function `api/admin.js?a=session|login|logout|data|save|delete|upload|rebuild` (HMAC cookie, `X-Kala-Admin` header + Origin check, login rate limit via `admin_attempts`). Upload: browser JPEG → sharp WebP ≤1400 → Storage, name `<slug>-<6hex>.webp` (never overwritten). `sharp` moved to dependencies.
- Photo fixer: OpenCV.js from jsDelivr (`@techstark/opencv-js@4.10.0-release.1`) finds the quad (Canny/Otsu/saturation contours), drag corners + loupe, rotate 90°, own homography warp, aspect from camera model (Zhang & He) with edge-length fallback, `findBorder` trims plain paper/table border. Synthetic test: corners ±8px, ratio within ~2%, paper trimmed, no false trim.
- Site: `works.js` `setCatalog()` fills WORKS/COLLECTIONS in place; `liveStatus.js` fetches `/api/catalog` (catalogue + sold) before first render; images not in the bundle load from Storage. `useSeo` builds lazily. Painting OG falls back to its photo when no card.
- Server reads catalogue via `api/_lib/catalog.js` (DB, 10 s cache, fallback bundled works.json): order pricing, Shiprocket. `finalize` marks sold works `sold` in DB + triggers rebuild.
- Build: `scripts/catalog/pull.mjs` (first step of `npm run build`) rewrites works.json from DB (+ `storage` key) and downloads new photos. One-time `scripts/catalog/migrate.mjs`. Old local editor (`scripts/admin/`, `/__admin`) removed.

### 2026-11-15 — Admin panel go-live (`fa38f44`, `6802294`)
- Schema run (via Management API + `SUPABASE_ACCESS_TOKEN`), migrate (5 collections, 29 works, 34 photos in Storage), local end-to-end API test against the real DB passed, Storage CORS `*`. `VERCEL_DEPLOY_HOOK_URL` + `ADMIN_PASSWORD` set in Vercel. `__fixertest.html` deleted. Production verified: /admin 200, session `configured:true`, /api/catalog 200.

### 2026-11-15 — Artist page portrait (`be3c03d`, live)
- Hero centre photo (was `PHOTOS.park`) → `PHOTOS.marbleCutout` (`artist-marble-cutout.webp`): new red-top photo, marble background removed with rembg, legs fade out, no card, on a `bg-wall` arch (`rounded-t-full`), phones too. User compared it with a framed marble crop and chose the cut-out. Pot + cobalt tilted cards unchanged. `artist-park.webp` and `PHOTOS.cutout` (white-top) are now unused.

### 2026-11-21 — Launch sale ended
- `VITE_SALE_ON=false` in `.env.local` + Vercel production, `vercel --prod`. Sale code kept (switch only) for future sales. Live check: no sale text on /shop, no StrikethroughPrice in JSON-LD; full prices shown and charged.

### 2026-11-21 — 9 new paintings (plates 30–38, live)
- balloons, elephant-sunset (`elephant` id was taken), owl, fairy-lights, jagannath, teachers-day, cubes, lantern, dot-mandala. All `available`, no price yet (show "Price on request"). Added straight to Supabase (Storage + `works` rows) by a scratchpad script using `api/_lib` helpers; deploy hook fired (call timed out at 8 s but the deploy ran). Pages verified 200 live.
- Photos (WhatsApp 960×1280, the source limit): edges snapped to the paper/fabric boundary + perspective warp (OpenCV, scratchpad venv), light denoise + sharpen, WebP q90 at native size. Rotated: fairy-lights 90° CCW, teachers-day 90° CCW, lantern 180° (it was upside down). White paper border trimmed on teachers-day and lantern; kept on fairy-lights and jagannath (signature/date are in it). Dot mandala = round transparent cut-out.
- **Artist to check:** titles, mediums, sizes ("Small"/"Bookmark" guesses), years (only fairy-lights 2021 and jagannath 2024 are from the signatures), and set prices in `/admin`.

### 2026-11-21 — Admin prices not showing on the shop grid (fixed)
- Cause 1: `createBrowserRouter` starts loading the current page's chunk the moment it's created, and pages compute lists from WORKS at module load (Shop `SORTED`, Archive, Commission, home sections…). The router was created at import time, before `/api/catalog` had replaced WORKS → shop kept stale objects; artwork page (getWork at render) was fine. Now `router.jsx` exports `createRouter()`, called in `main.jsx` after `applyLiveStatus()`.
- Cause 2: deploy hook answers in ~7.5 s but `timedFetch` default was 8 s → admin saves often aborted before Vercel queued a build, so the bundled works.json stayed old (and it's what the site uses when a cold `/api/catalog` takes >1.5 s). Hook timeout now 25 s (`api/admin.js` maxDuration 30).

### 2026-11-22 — Delivery charge + optional framing (`57c9082`, live)
- `src/data/shipping.js` (shared by site, API, SEO build): delivery free when paintings + framing ≥ ₹1,499, else flat ₹50 per order; frame ₹120 small / ₹400 large.
- Frame offered per work via new catalogue field `frameSize` ('small'|'large'|'none'; missing = automatic: offered when `framing` is "Unframed"/"No", large if size is A0–A3). Admin: "Framing option for buyers" select; `cleanWork` keeps it. Named `frameSize` so it can't clash with order line `frame` (₹ charge).
- Cart: `framed` ids in BagContext (localStorage `kala-frames`); `FrameOption` checkbox on artwork page (buyable + frameable), drawer, cart step. `cartTotals(ids, framed)` in works.js; Totals shows Framing + Delivery + "Add ₹X more for free delivery".
- `/api/order` takes `frames: [id]`, lines get `frame`, amount includes delivery. Delivery isn't stored separately: `paidTotals(order)` = amount − paintings − frames. Shiprocket gets a "Framing: <title>" item + `shipping_charges`; emails/track show framing + delivery. Mocked test passed.
- Copy updated: policies (UPDATED 22 Nov), FAQ (+ framing Q), artwork disclosures, order page, SEO copy/meta (Offer shippingRate per painting), llms, og.mjs text (shop/order OG images still show old text until `npm run og -- shop order`).
- Currently every frameable buyable work resolves to small (₹120); none auto-large. Bookmarks + dot mandala are frameable by default — artist can set "Don't offer" in /admin.

### 2026-12-16 — Christmas & New Year sale + Christmas Edition set (`bd070aa`, live)
- Sale on via env (Vercel production + `.env.local`): `VITE_SALE_ON=true`, `PERCENT=25`, `NAME="Christmas & New Year sale"`, new `VITE_SALE_REASON="For Christmas and the New Year"` (opening of the home banner sentence; default = launch text), `ENDS=2027-01-10T23:59:59+05:30` (was 1 Jan; extended to 10 Jan on 2026-12-17 at the user's request; switches off by itself; a redeploy after that removes the banners from pre-rendered pages).
- 2026-12-17 (`8436600`): user asked for the sale on the Christmas set only. New env `VITE_SALE_WORKS=christmas-edition` (comma ids; empty = whole shop) checked by `discounted(full, now, id)` / `saleCovers(id)` in sale.js (site, SEO, `/api/order`), and `VITE_SALE_SCOPE="the Christmas Edition"` for banner text. With one work on sale, banners link to its page (`SALE.link`) and the home sale block shows one card. Title is now "Christmas Edition I: Merry & Bright" (id unchanged).
- 2026-12-17 (`c724554`): new collection `christmas` "Christmas Edition" (chapter VI, lead = christmas-edition; row added to Supabase `collections`, SEO copy in copy.json). The set of 4 moved into it, plus `christmas-stockings` "Christmas Edition II: Stockings on the Line" (plate 40, ₹600) and `christmas-snowflake` "Christmas Edition III: Snowflake" (plate 41, ₹500): single canvases cut from WhatsApp photos (`cut1.py`, ~618px native). All three on sale (`VITE_SALE_WORKS`); new env `VITE_SALE_LINK=/collections/christmas` sends the banners to the collection. Commit messages with quotes: use `git commit -F file` (PowerShell 5.1 breaks quoted args to native exes).
- 2026-12-17 (later): user asked to drop the "Christmas Edition I/II/III" numbering (the collection already says Christmas Edition): titles now "Merry & Bright", "Hung with Care" (stockings), "Let It Snow" (snowflake); ids unchanged. Stockings + snowflake photos re-cut with hand-picked corners (`clean1.py`: zoomed corners, 6px inset) — the old cut kept the board's dark side edge/shadow; plus a gentle per-row light-falloff flatten. New files `christmas-stockings-ad9558.webp`, `christmas-snowflake-ca3bb2.webp`.
- 2026-12-17 (evening): 4th Christmas work `christmas-lamppost` "Lamplight & Holly" (plate 42, ₹900 → ₹675 (price changed from ₹700 at the artist's request), cut with `clean1.py`), added to `VITE_SALE_WORKS` (local + Vercel). Artist confirmed all Christmas canvases are 4 × 4 in (set: "Set of 4, each 4 × 4 in").
- 2026-12-17 (night): 5th Christmas work `christmas-candy-cane` "Peppermint & Gold" (plate 43, ₹500 → ₹375 (was ₹400), medium "Acrylic on canvas" per artist, 4 × 4 in), added to `VITE_SALE_WORKS` (local + Vercel).
- 2026-12-17 (late): renamed at the user's request (ids unchanged): stockings → "Happiness Inside", snowflake → "A Wish", candy cane → "Christmas Candy". Sale extended to 10 Jan.
- 2026-12-17 (late): **Prints.** User asked for one product: all 8 Christmas paintings (4 set canvases + stockings, snowflake, lamppost, candy cane) as prints, 4 × 4 in each, ₹500 for the whole set, no sale, normal delivery, no framing, cart + online pay. New collection `prints` (VII "Prints") + work `christmas-prints` (plate 44, image = 4×2 grid made from the existing photos, `ship` 0.25 kg 20×20×3 = guess). New catalogue flag `print: true` (kept by `cleanWork`): `discounted(…, print)` never discounts it, `frameOf` returns null, `/api/order` doesn't hold it and marks lines `print`, finalize filters it from sold/clash and deletes the hold row `sell_works` makes for it (`unholdPrints`; SQL unchanged, no Supabase access token any more). `isPrint`/`kindLabel`/`countLabel` in works.js; artwork page, cart, order summary, FAQ ("Does KALA sell prints?"), Terms (UPDATED 17 Dec) reworded; Christmas collection page links to the set. Artist to confirm paper/print method, parcel size. Then renamed "Prints (Set of 8)" and also listed in Christmas Edition via new catalogue field `also: ['christmas']` (`inCollection(w, id)` in works.js; shop filter/counts, collection pages, SEO `worksIn`; kept by `cleanWork`, not editable in /admin UI but preserved on save).
- 2026-12-20: **Set of 4 split into singles** (user): `christmas-tree` "Christmas Tree" (pl. 39, sold), `christmas-baubles` "Christmas Balls" (45, sold), `christmas-candle` "Ray of Hope" (46, sold), `christmas-gifts` "Someone’s Wish" (47, available). Asked prices after 25% off: 400/400/400/300 → full ₹533 (rounds to ₹400; no whole price gives exactly 400) and ₹400. Images = 672px crops of the old 2×2. `christmas-edition` deleted (no orders); vercel.json 301 `/artwork/christmas-edition` → `/collections/christmas`; Christmas collection lead → `christmas-gifts`; `VITE_SALE_WORKS` (local + Vercel) now lists the 4 new ids. Desert Cactus marked sold same day. Then: Ray of Hope back to available (₹533 → ₹400 in sale; ₹533 after the sale ends unless the artist changes it), Christmas Candy sold.
- (Old, removed 2026-12-20) work `christmas-edition` (plate 39, Small Works, ₹1,600 → ₹1,200 in the sale; price raised to ₹1,800 → ₹1,350 on 2026-12-17, `frameSize: none`): 4 small canvases cut from one photo (OpenCV GrabCut quad + perspective warp, scratchpad venv) and laid out 2×2 on a transparent background (user rejected the white version), edge to edge, 56px gaps, 1400×1400. Detail views crop each canvas (origins 0%/100%, scale 2.1). Added straight to Supabase by a scratchpad script.
- Gotcha: piping a value from PowerShell into `vercel env add` stores a BOM + CRLF. Write the value to a file with `[IO.File]::WriteAllText` and use `cmd /c "vercel env add K production < file"`.
- **Artist to check:** set title, medium ("Acrylic on canvas board"), size ("Set of 4 small square canvases"), year 2026.

### 2026-12-20 — Instagram carousel for the Christmas Edition (uncommitted)
- `brand/instagram/christmas-2026/`: `slide-1…8.jpg` (1080×1350, one seamless panorama) + `caption.txt` (sale prices). Style from the artist's two reference posts: digital scrapbook — paintings as full-bleed torn-edge backdrops, polaroids, white-outlined cut-outs, hand lettering (Sacramento + Gochi Hand), one white line through all slides. Built as an SVG page rendered in headless Edge, then sliced (source in that session's scratchpad, not in repo).
- Second version in `christmas-2026/polaroids/`: 4 slides, 1080×1440 (3:4) + `caption.txt`, after a scrl "November Memories" reference — flat wine background, 8 crinkled polaroids across the swipes, Antonio title + pink pen script + Instrument Serif italic. Artist wants both versions kept.

## Open / Next up

- **Sale ends 10 Jan 2027 (23:59 IST):** after that, set `VITE_SALE_ON=false` in Vercel and redeploy (so pre-rendered SEO pages drop the sale price too).

- **Framing/delivery:** artist to review which paintings offer framing (and large vs small) in /admin.

- **Admin panel:** first real login + small edit on live `/admin` (confirm a Vercel deploy starts). Revoke the Supabase access token and remove it from `.env.local`. Optional: delete unused `artist-park.webp` / `artist-white-top-cutout.webp`.

- **After deploying the SEO change:** `npm run indexnow`; in Google Search Console request indexing for `/`, `/artist`, `/shop` and resubmit the sitemap; link the site from the Instagram + YouTube bios (strongest brand-entity signal).

- **SEO after deploy:** add the site to Google Search Console + Bing Webmaster Tools, submit `/sitemap.xml`, test a painting URL in Rich Results Test. Pre-rendered Product schema reflects works.json at build time — a painting sold online still shows InStock until the next deploy (update status in the editor + push).

- **Payment flow:** Supabase project set up, schema run, `SUPABASE_URL`/`SUPABASE_SECRET_KEY` in `.env.local` + Vercel (verified 2026-11-11: insert, hold_works, update and delete all work). Code committed + pushed (`5f875a8`…`71c1e0b`), live: `/api/availability` 200 from production Supabase, `/track` 200. Still to do: Razorpay webhook + `RAZORPAY_WEBHOOK_SECRET`, confirm Razorpay keys in Vercel, one test purchase (cancel the Shiprocket order after). Test with Razorpay test keys first, then switch to live keys.
- Set real prices for Ganesha, Vitthal, Happy Cat (and any "₹ 00,000" placeholders) in the editor.

- **Shiprocket:** env vars are set (Vercel + `.env.local`); place one real test order, confirm it shows under the Kala channel, then cancel it.

- **Paste the Web3Forms access key** (from web3forms.com, made with kishoranushka96@gmail.com) into `FORM_ACCESS_KEY` in `src/data/site.js`, then test each form once. Without it, forms show the "couldn't be sent" error.
- Copy is filled (2026-11-12) but the artist should review the assumptions listed under that date. Reel links still all point to the reels page, not to individual reels.

## Decisions & gotchas

- Vercel fallback: with `cleanUrls`, a rewrite to `/index.html` silently fails (raw NOT_FOUND). Unknown URLs are handled by `dist/404.html` (written by `scripts/seo/build.mjs`) — don't delete it or re-add the catch-all rewrite. Preview deploys are SSO-protected: test them with `vercel curl <path> --deployment <url> '--' '-sI'`.

- Shiprocket API login must be a separate **API user** (Settings → API → Configure → Create API user) with an email different from the main account (kishoranushka96@gmail.com). Main-account login → 403 "login detail incorrect" (cause of the first paid order KALA-MWCEBLHA2PS not reaching Shiprocket, 2026-11-11). Env values are trimmed in code. Fixed with a new API user; KALA-MWCEBLHA2PS re-pushed by hand (Shiprocket order 1722298468, test — cancel it). Shiprocket's `/channels` only lists "CUSTOM" (id 12903893, shown in the panel as "KALA (CUSTOM)") — that's the Kala channel; set `SHIPROCKET_CHANNEL_ID=12903893` to skip the name lookup.
- Customer confirmation email is HTML (`api/_lib/email-html.js`: tables + inline styles, 600px fluid, one phone media query, bulletproof/VML button). Logo embedded as CID attachment from `api/_lib/email-logo.js` (generated by `node scripts/email-logo.mjs`). Test-sent via Resend 2026-11-12. Real customers only get it once `MAIL_FROM` (verified domain in Resend) is set — the test sender can only mail the Resend account's own address.
- "Flute and Veena" and "Radha and Krishna in Blue" look alike but are different paintings (confirmed by user) — keep both.
- Faithful to the canvas; keep motion data attributes (`data-reveal`, `data-words`, `data-spin`…). Page choreography via `usePageMotion(fn)`.
- Colours/fonts: change only in the THEME block of `src/styles/index.css`; use role classes (`bg-primary`, `text-secondary`…), never raw hex in JSX.
- Box with `aspect-ratio` + flex-centred img needs `min-h-0 overflow-hidden` (else it grows) — use `Mat`.
- Tailwind conflicting utilities on one element (e.g. `text-primary` + `text-on-primary`) → unpredictable; put colour in one place. Arbitrary `calc()` needs `_` for spaces.
- Visual check: `npx vite preview --port 4173`, then Edge headless screenshot with `?still` (freezes motion; GSAP doesn't advance under headless virtual time). Edge min window ≈500px → for phone, load page in a 390px iframe.
- Canvas files: Artifact read with `path` = `project/X.dc.html`; images: `path` = bare 32-hex blob id, one per call.
- Windows PowerShell 5.1: no `&&`; `Get-Content` shows UTF-8 as mojibake (files are fine). Don't rewrite files via `Get-Content | Set-Content` — it corrupts UTF-8; use Edit/Write. Start the preview with `Start-Process cmd.exe -ArgumentList '/c','npx vite preview …'`.
- **Soft 404 (GSC, 2026-11-11):** Google's renderer doesn't advance GSAP frames → entrance animations left every page blank → homepage "Soft 404". Fix in `src/motion/gsap.js`: crawlers/headless/`navigator.webdriver` (UA regex `CRAWLER`) get `stillFrames` (same as `?still`): final state, no motion. Real browsers unaffected. Never let content depend on an animation finishing to become visible for bots.
- SEO copy is in `src/seo/copy.json`, not works.json; new painting → optional copy entry + `npm run og -- <id>`. Don't remove the `<!--seo:head-->`/`<!--seo:body-->` markers in `index.html` (build fails without them).
- Catalogue = Supabase, not works.json: `npm run build` overwrites works.json from the DB, so edit paintings in `/admin`, never by hand. Deploy hook (`api/_lib/deploy.js`) fires on admin save/delete/rebuild and when a work sells; code changes still deploy via git push.
- Background removal (rembg, isnet-general-use + u2net_human_seg masks): venv + models are in an older session's scratchpad (`…/d47059bc…/scratchpad/venv`, `u2net/models/<name>/<name>.onnx`). `U2NET_HOME` must be a flat folder holding `<name>.onnx` (hard-link them), else rembg re-downloads 180 MB at ~10 kB/s.
- New paintings: use `/admin`. Other photos: drop JPG in `src/assets/images/`, run `node scripts/optimize-images.mjs`, reference the `.webp` via `img('name.webp')` in `works.js`, delete the JPG.

## Session log

- 2026-12-20 — Made the Christmas Edition Instagram carousel (8 slides + caption) in `brand/instagram/christmas-2026/`; uncommitted, not posted.

- 2026-12-17 — Christmas Edition: own collection + 2 paintings (₹600/₹500, 25% off); numbering dropped (Merry & Bright / Hung with Care / Let It Snow); stockings + snowflake re-cut without the dark edge.

- 2026-12-16 — Christmas & New Year sale (25% off, until 1 Jan) + Christmas Edition set of 4 (₹1,600) on white. Committed `bd070aa`, pushed, verified live.
- 2026-11-22 — Delivery ₹50 below ₹1,499 (free above) + optional framing (₹120/₹400) across cart, API, Shiprocket, emails, admin, policies, SEO. Mocked checkout test passes. Committed `57c9082`, pushed, production verified.
- 2026-11-21 — Shop grid ignored admin prices: router now created after the live catalogue loads; deploy-hook timeout 8 → 25 s. Committed + pushed.
- 2026-11-21 — Added 9 paintings (cropped, straightened, 3 re-oriented) to Supabase; live after deploy-hook rebuild. Prices still to set.
- 2026-11-21 — Ended the launch sale (env switch off in Vercel + local), redeployed, verified live.

- 2026-11-15 — Artist hero → background-removed marble-wall portrait on an arch; admin panel + deploy hook live; `__fixertest.html` removed. All committed + pushed, production verified. Left: live /admin test edit, revoke Supabase token.

- 2026-11-12 — Fixed Vercel NOT_FOUND on non-pre-rendered URLs (404.html shell replaces broken rewrite), friendly route error page + stale-chunk reload, case-insensitive ids. Committed (`f6d0c30`, reel covers `b54a51b`), pushed, `vercel --prod`; verified live.

- 2026-11-12 — Contact: form in hero (first screen on phone too), photo removed, heading fixed; wearables mandala behind photos. Committed everything (`5327f36`), pushed, `vercel --prod` → live at kala.anushkakishor.in (/, /contact, /shop, /artwork/shiva, /api/availability = 200).

- 2026-11-12 — Brand SEO: visible Q&A + FAQPage schema (home/shop/contact), brand aliases in schema, copy + OG for 8 new works, IndexNow script. Builds clean; uncommitted.

- 2026-11-12 — Added 8 cropped/straightened paintings to the shop; Contact photo → background-removed cut-out, no card, blends with the page. Builds clean; uncommitted.
- 2026-11-12 — Phones had zero motion (gsap.matchMedia needs one matching condition) → fixed; stuck-card/refresh fix; sticky sale bar. Verified with emulated iPhone; uncommitted.

- 2026-11-11 — Audit: API hardening (timeouts, rate limit, lost-race handling), cart sanitise + cross-tab sync, order-page error recovery, form error messages, security headers, editor CSRF. Builds clean; mocked API tests pass; uncommitted.
- 2026-11-11 — SEO: per-route pre-rendered HTML, JSON-LD, sitemap, robots, llms.txt/llms-full.txt, 34 OG cards, icons, manifest. Builds clean, verified in preview; uncommitted.
- 2026-11-11 — Razorpay + Supabase checkout, /track page, studio text removed. Builds clean; mocked tests pass; uncommitted, not deployed (needs env + schema first).
- 2026-11-11 — Editor, logo, Shiprocket; committed in 6 commits, pushed, deployed to kala.anushkakishor.in. Next: Web3Forms key, Shiprocket test order.
- 2026-11-11 — Painting data → works.json + local editor at /__admin (npm run admin). Builds clean.
- 2026-11-10 — Wired commission/contact/order forms to email via Web3Forms. Builds clean; uncommitted. Next: paste access key, test, commit/push.
<!-- Newest first. One entry per session: date — what changed — where things were left. -->
- 2026-11-02 — Mobile-friendly motion, WebP + lazy images. Builds clean; uncommitted. Next: commit/push, pick a form-to-email service.
- 2026-11-01 — Ported the whole beige redesign page by page, centralised theme tokens, removed films. All pushed; origin/main in sync at 170cdde. Next: verify Vercel deploy, then forms backend / real content.
- 2026-11-01 — Set up MEMORY.md, CLAUDE.md and /wrap-up for session continuity.
- 2026-10-29 — Built and committed the full React port.

