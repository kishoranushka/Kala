/* KALA — artwork and collection records shared by every page.
   The paintings live in the database and are edited in the admin panel (/admin). works.json is the
   snapshot taken at build time (scripts/catalog/pull.mjs); before the first render the site swaps in
   the live catalogue from /api/catalog (liveStatus.js → setCatalog), so changes show without a deploy.
   Status is one of: available · sold · archived · inquiry  (a business state — never inferred from price). */

import DATA from './works.json';
import { discounted, rupeesOf } from './sale';
import { framePrice, orderTotals } from './shipping';

/* every image in src/assets/images, by file name (e.g. 'peacock.webp') */
const IMAGES = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/images/*.{webp,jpg,jpeg,png}', { eager: true, import: 'default' })).map(([p, url]) => [p.split('/').pop(), url]),
);
/* photos uploaded in the admin panel since the last build are served from Supabase Storage */
let storage = DATA.storage || null;
const remote = (file) => (storage && /^[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(file) ? `${storage}/${encodeURIComponent(file)}` : undefined);
const img = (file) => {
  const url = IMAGES[file] ?? remote(file);
  if (!url) console.warn(`[works] missing image: ${file}`);
  return url;
};
/* URL of an image by file name, or undefined (used by src/seo) */
export const imageSrc = (file) => IMAGES[file] ?? remote(file);

/* every status pairs a word with a shape, never colour alone (see StatusBadge) */
export const STATUS = {
  available: { label: 'Available', rank: 0 },
  inquiry: { label: 'Inquiry only', rank: 1 },
  sold: { label: 'Sold', rank: 2 },
  archived: { label: 'Archived', rank: 3 },
};

/* the word shown to visitors. "Archived" reads cold, so archived works say where they are instead:
   murals live on the wall they were painted on; other archived pieces are kept or were given away.
   A work can set its own `badge` in works.json (keep it true: e.g. "Gifted", "Commissioned"). */
export const statusLabel = (w) => {
  if (w.status !== 'archived') return STATUS[w.status].label;
  if (w.badge) return w.badge;
  return w.collection === 'murals' ? 'Painted on a wall' : 'Private collection';
};

/* forgiving about how a status was typed: "Sold", "Inquiry Only", "inquiry"… */
const normalizeStatus = (s) => {
  const key = String(s ?? '').trim().toLowerCase().replace(/\s*only$/, '');
  return STATUS[key] ? key : 'inquiry';
};

/* filled in place by setCatalog, so every importer sees the same (live) arrays */
export const COLLECTIONS = [];
export const WORKS = [];
const worksById = new Map();
const collectionsById = new Map();

const toWork = ({ room, ...w }) => ({
  ...w, // keeps `image` (the file name) for the SEO helpers
  status: normalizeStatus(w.status),
  img: img(w.image),
  ...(room?.image ? { room: { ...room, img: img(room.image) } } : {}),
});

/* replace the catalogue (the build's snapshot, then the live one from /api/catalog) */
export function setCatalog({ collections, works, storage: base }) {
  if (base) storage = base;
  if (Array.isArray(collections) && collections.length) {
    COLLECTIONS.splice(0, COLLECTIONS.length, ...collections);
    collectionsById.clear();
    COLLECTIONS.forEach((c) => collectionsById.set(c.id, c));
  }
  if (Array.isArray(works) && works.length) {
    WORKS.splice(0, WORKS.length, ...works.filter((w) => w?.id && w.image).map(toWork));
    worksById.clear();
    WORKS.forEach((w) => worksById.set(w.id, w));
  }
}
setCatalog(DATA);

/* photographs of the artist and her work off the canvas (real, not artworks) */
export const PHOTOS = {
  exhibition: { img: img('exhibition-wall.webp'), w: 900, h: 1600, alt: 'Two of Anushka’s framed paintings, Radha and Krishna above an orange-and-blue Ganesha, hung at an exhibition beside her artist card' },
  withPeacock: { img: img('artist-with-peacock.webp'), w: 1139, h: 1600, alt: 'Anushka Kishor smiling, holding up her peacock painting, with more of her paintings spread on the table in front of her' },
  outdoors: { img: img('little-buddha-outdoors.webp'), w: 1125, h: 1500, alt: 'Anushka sitting on a rock outdoors, holding up a small painting of a smiling monk on a lotus' },
  childSketch: { img: img('child-sketch.webp'), alt: 'A red line sketch of a child with hands on cheeks on a white canvas board, brushes and paints on the desk behind' },
  faceClose: { img: img('face-paint-closeup.webp'), alt: 'Close-up of Anushka in face paint: blue glitter across one cheek, bold black eyeliner and lips, painted stitches at the corner of the mouth' },
  faceRose: { img: img('face-paint-blue-rose.webp'), alt: 'Anushka in the same face paint and black gloves, holding a blue rose' },
  gown: { img: img('costume-rose-gown.webp'), alt: 'Anushka in a corridor, looking back over her shoulder, wearing a black gown with a long sheer train covered in black roses' },
  jacketBack: { img: img('jacket-butterfly-back.webp'), alt: 'The back of an olive jacket hand-painted with a large monarch butterfly in orange, yellow and teal' },
  jacketWorn: { img: img('jacket-worn.webp'), alt: 'Anushka wearing the olive jacket off one shoulder, a painted butterfly on the sleeve and a painted leaf collar' },
  jacketBench: { img: img('jacket-park-bench.webp'), alt: 'Anushka sitting on a park bench with the painted butterfly jacket draped beside her' },
  paintingMural: { img: img('painting-mural.webp'), alt: 'Anushka in a red jacket painting a colourful mandala mural high on a white wall' },
  /* Artist page hero: photo against a marble wall, background removed (transparent WebP, legs fade out) */
  marbleCutout: { img: img('artist-marble-cutout.webp'), w: 758, h: 1426, alt: 'Anushka smiling, hands in her pockets, in a red top and blue jeans' },
  pot: { img: img('artist-painted-pot.webp'), alt: 'Anushka holding a hand-painted pot in red, yellow and black, in front of a geometric wall painted in pink, sky blue, grey and black' },
  cobalt: { img: img('artist-cobalt-wall.webp'), alt: 'Anushka smiling in front of a cobalt-blue wall, a marigold tucked behind her ear, wearing her hand-painted olive jacket' },
  /* same photo as whiteTop with the background removed (transparent WebP) — sits straight on the page */
  cutout: { img: img('artist-white-top-cutout.webp'), w: 781, h: 1105, alt: 'Anushka smiling at the camera in a white top, owl earrings' },
  whiteTop: { img: img('artist-white-top.webp'), alt: 'Anushka smiling at the camera in a white top, owl earrings, against a pale wall' },
};

/* Instagram reels from @kala.anushkakishor.in — cover = a still from the reel (src/assets/images/reel-*.webp) */
const reel = (code) => `https://www.instagram.com/reel/${code}/`;
export const REELS = [
  { cover: img('reel-taping-wall.webp'), title: 'Work in progress: taping out a wall', url: reel('CUE2ShOJUc4'), alt: 'Anushka taping out shapes on a white wall beside painted red and yellow hexagons, her shadow on the wall' },
  { cover: img('reel-mandala-wall.webp'), title: 'A mandala wall, finished', url: reel('CTcf5PZq3h-'), alt: 'Corner of a painted wall mandala in orange, red, green and yellow petals above a blue ledge' },
  { cover: img('reel-minion-wall.webp'), title: 'A Minion on the wall', url: reel('CNcmxe0J_lc'), alt: 'Anushka beside a waving Minion she painted on her wall, above blue hanging shelves' },
  { cover: img('reel-bicycle.webp'), title: 'Relishing old memories', url: reel('CUZ_tleJ__5'), alt: 'A painting of a rust-brown bicycle with a basket of white flowers on a blue background, foam roses beside it' },
  { cover: img('reel-varnishing.webp'), title: 'Varnishing a new piece', url: reel('CU7poELps4x'), alt: 'Close-up of a red and pink painted face with closed eyes, freshly varnished, flowers on the canvas edge' },
  { cover: img('reel-jagannath-sketch.webp'), title: 'Sketching Lord Jagannath', url: reel('C5D3EdHSb1v'), alt: 'Hands sketching Lord Jagannath in black marker, with small colourful paintings and markers on the table' },
];

/* studio photographs (real, not artworks) */
export const STUDIO = {
  paints: { img: img('studio-paint-table.webp'), w: 1280, h: 540, alt: 'Acrylic paint pots, two brushes and an unpainted terracotta pot on a green cloth' },
  lotus: { img: img('studio-lotus-sketchbook.webp'), w: 720, h: 1280, alt: 'A sketchbook with two red lotus line drawings beside dot-painted terracotta pots' },
  easel: { img: img('escape-key-easel.webp'), w: 1705, h: 1800, alt: 'The Escape Key painting on a small wooden easel beside two ceramic bells' },
};

/* ------------------------------------------------------------------ helpers */
export const getWork = (id) => worksById.get(id);
export const getCollection = (id) => collectionsById.get(id);
/* a work's own collection, or one it is also listed in (`also: [id…]`, e.g. a print set shown with the paintings) */
export const inCollection = (w, collectionId) => w.collection === collectionId || (Array.isArray(w.also) && w.also.includes(collectionId));
export const worksIn = (collectionId) => WORKS.filter((w) => inCollection(w, collectionId));
export const availableWorks = () => WORKS.filter((w) => w.status === 'available');

export const isAvailable = (w) => w.status === 'available';
/* a print (`print: true` in the catalogue): never sells out, never on sale, no framing */
export const isPrint = (w) => Boolean(w?.print);
/* "Original" / "Prints", for cart lines */
export const kindLabel = (w) => (isPrint(w) ? 'Prints' : 'Original');
/* "2 originals", or "2 items" once prints are in the cart */
export const countLabel = (works) => {
  const n = works.length;
  const word = works.some(isPrint) ? 'item' : 'original';
  return `${n} ${word}${n === 1 ? '' : 's'}`;
};

/* "₹ 12,000" → 12000 (0 if no price is set) — the full price, before any sale */
export const priceValue = (w) => rupeesOf(w?.price);
export const formatINR = (n) => `₹ ${Number(n).toLocaleString('en-IN')}`;
/* can be bought online: available and has a real price */
export const isBuyable = (w) => w.status === 'available' && priceValue(w) >= 1;
/* what the buyer pays today (the sale price while a sale runs) */
export const payValue = (w) => (isBuyable(w) ? discounted(priceValue(w), Date.now(), w.id, isPrint(w)) : priceValue(w));
/* a buyable work whose price is cut right now */
export const onSale = (w) => isBuyable(w) && payValue(w) < priceValue(w);
/* the cart's money: paintings at today's price, the frames asked for (only where offered), delivery.
   Same rules as /api/order (src/data/shipping.js), so the page shows what Razorpay charges. */
export function cartTotals(ids, framed = []) {
  const works = ids.map(getWork).filter(Boolean);
  const lines = works.map((w) => ({ price: payValue(w), frame: framed.includes(w.id) ? framePrice(w) : 0 }));
  const full = works.reduce((s, w) => s + priceValue(w), 0);
  const t = orderTotals(lines);
  return { ...t, full, saved: full - t.paintings, count: works.length };
}
export const ratioOf = (w) => `${w.w} / ${w.h}`;
export const metaLine = (w) => `${w.medium} · ${w.size}`;
export const plateLabel = (w) => `Pl. ${w.plate} · ${getCollection(w.collection).title}`;
export const pad2 = (n) => String(n).padStart(2, '0');

/* what to offer instead of a price when a work can't be bought */
export function priceLine(w) {
  if (w.status === 'available') return isBuyable(w) ? formatINR(payValue(w)) : 'Price on request';
  if (w.status === 'sold') return 'Commission something similar';
  if (w.status === 'inquiry') return 'Enquire about this work';
  return 'Commission a wall';
}
