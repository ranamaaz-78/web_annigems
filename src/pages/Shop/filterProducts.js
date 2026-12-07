// Pure filter + sort over the static catalogue.
// 'jewellery' is every category except the raw gemstones and mountings.
const NON_JEWELLERY = ['gemstones', 'mountings'];

import { MAX_PRICE } from '../../data/catalog';

// The price slider's span: the cheapest to the dearest piece, on a round step that suits the spread.
export function priceBounds(prices) {
  const list = prices.filter((n) => Number.isFinite(n) && n >= 0);
  if (!list.length) return [0, MAX_PRICE, 50];
  const low = Math.min(...list);
  const high = Math.max(...list);
  const span = high - low;
  const step = span > 20000 ? 500 : span > 5000 ? 100 : span > 1000 ? 50 : 10;
  const floor = Math.floor(low / step) * step;
  return [floor, Math.max(floor + step, Math.ceil(high / step) * step), step];
}

export function filterProducts(products, { category, minPrice = 0, maxPrice = Infinity, stones, sort }) {
  const stoneKeys = stones.map((s) => s.toLowerCase());

  const result = products.filter((p) => {
    if (category === 'jewellery') {
      if (NON_JEWELLERY.includes(p.category)) return false;
    } else if (category !== 'all' && p.category !== category) return false;
    if (p.price < minPrice || p.price > maxPrice) return false;
    if (stoneKeys.length) {
      const stone = p.stone.toLowerCase();
      const matches = stoneKeys.some((s) => (s === 'no stone' ? stone === 'no stone' : stone.includes(s)));
      if (!matches) return false;
    }
    return true;
  });

  const sorters = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    newest: (a, b) => (b.badge === 'New') - (a.badge === 'New'),
  };
  return sorters[sort] ? [...result].sort(sorters[sort]) : result;
}
