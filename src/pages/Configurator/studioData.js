import { CONFIG_COMBOS, CONFIG_RINGS, CONFIG_SIZES, CONFIG_STONES, SIZE_CHART } from '../../data/configurator';
import { PRODUCTS } from '../../data/products';

// Design Your Ring draws on two backend sources:
//  - GET /configurator: mountings (rings), gemstones, which stone each mounting takes (combos + photos),
//    sizes per mounting, the size chart and guide. POST /configurator/price prices a finished design live.
//  - GET /products: the catalogue's Mountings and Gemstones pages for the same pieces (smaller WebP photos,
//    loose-stone pictures, ratings and a page to read more). Matched by slug or name; optional.

const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const findProduct = (category, item) =>
  PRODUCTS.find((p) => p.category === category && (p.slug === item.slug || norm(p.name) === norm(item.name))) ?? null;

export const comboImage = (ring, stone) => (ring && stone ? stone.images[ring.id] : null) || ring?.image || null;

export const offersStone = (ring, stone) => Boolean(ring && stone && CONFIG_COMBOS.some((c) => c.ring_id === ring.id && c.stone_id === stone.id));

export function mountings() {
  return CONFIG_RINGS.map((ring) => {
    const product = findProduct('mountings', ring);
    const stones = CONFIG_STONES.filter((s) => offersStone(ring, s));
    const cheapest = stones.length ? Math.min(...stones.map((s) => s.gemPrice)) : 0;
    return {
      ...ring,
      product,
      stones,
      thumb: product?.thumb || ring.image,
      setPrice: ring.goldValue + ring.craftFee, // gold + craftsmanship, before the stone
      fromPrice: ring.goldValue + ring.craftFee + cheapest,
      sizes: ring.sizes?.length ? ring.sizes.map(String) : CONFIG_SIZES.map(String),
    };
  });
}

export function gemstones() {
  return CONFIG_STONES.map((stone) => {
    const product = findProduct('gemstones', stone);
    return { ...stone, product, picture: product?.thumb || product?.image || null };
  });
}

export const sizeRow = (size) => SIZE_CHART.find((r) => String(r.us) === String(size)) ?? null;
