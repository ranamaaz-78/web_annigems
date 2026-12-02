import { useSyncExternalStore } from 'react';
import ProductCardA from './ProductCardA';
import ProductCardB from './ProductCardB';

// Two card designs while the client chooses: A = "Showcase" arch, B = "Gilded Frame".
// The choice is stored in the browser (localStorage "aani-card") and switched with <CardStyleSwitch />.
// Once a design is chosen, render that card directly and delete the other one + the switch.
const KEY = 'aani-card';
const listeners = new Set();
const read = () => {
  try {
    return localStorage.getItem(KEY) === 'b' ? 'b' : 'a';
  } catch {
    return 'a';
  }
};

export function setCardStyle(style) {
  try {
    localStorage.setItem(KEY, style);
  } catch {
    // storage blocked: the switch still works for this page view
  }
  listeners.forEach((l) => l());
}

export const useCardStyle = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
  );

export default function ProductCard(props) {
  return useCardStyle() === 'b' ? <ProductCardB {...props} /> : <ProductCardA {...props} />;
}
