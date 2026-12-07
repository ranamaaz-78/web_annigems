import { useEffect, useMemo, useState } from 'react';
import { CURRENCY } from '../../data/site';
import { formatPriceRounded } from '../../utils/format';

const BUCKETS = 18;
const COMMIT_MS = 280; // dragging updates the grid once the hand rests, not on every step

const currencySymbol = (() => {
  try {
    return (
      new Intl.NumberFormat('en-IE', { style: 'currency', currency: CURRENCY || 'EUR' }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? '€'
    );
  } catch {
    return '€';
  }
})();

// Price filter: a price histogram of the pieces that match the other filters, a two-handle slider and two
// typed fields. Values are whole currency units; `bounds` is the catalogue's own price span.
export default function PriceRange({ bounds, value, onChange, prices }) {
  const [lo, hi, step] = bounds;
  const [draft, setDraft] = useState(value);
  const [synced, setSynced] = useState(value);
  const [typed, setTyped] = useState(null); // text in a field while it is being edited: { which, text }

  // The URL changed from outside (reset, back button): take the new value.
  if (synced[0] !== value[0] || synced[1] !== value[1]) {
    setSynced(value);
    setDraft(value);
  }

  useEffect(() => {
    if (draft[0] === value[0] && draft[1] === value[1]) return undefined;
    const t = setTimeout(() => onChange(draft), COMMIT_MS);
    return () => clearTimeout(t);
  }, [draft, value, onChange]);

  const [min, max] = draft;
  const pct = (n) => ((n - lo) / (hi - lo || 1)) * 100;

  const bars = useMemo(() => {
    const counts = new Array(BUCKETS).fill(0);
    prices.forEach((p) => {
      const i = Math.min(BUCKETS - 1, Math.max(0, Math.floor(((p - lo) / (hi - lo || 1)) * BUCKETS)));
      counts[i] += 1;
    });
    const top = Math.max(1, ...counts);
    return counts.map((c) => c / top);
  }, [prices, lo, hi]);

  const inRange = prices.filter((p) => p >= min && p <= max).length;

  const setMin = (n) => setDraft(([, b]) => [Math.min(Math.max(lo, n), b), b]);
  const setMax = (n) => setDraft(([a]) => [a, Math.max(Math.min(hi, n), a)]);

  const commitTyped = () => {
    if (!typed) return;
    const n = Math.round(Number(typed.text.replace(/[^\d.]/g, '')));
    if (typed.text.trim() !== '' && Number.isFinite(n)) (typed.which === 'min' ? setMin : setMax)(n);
    setTyped(null);
  };

  const field = (which, n, label) => (
    <label className="pr-field">
      <span className="pr-field-label">{label}</span>
      <span className="pr-input">
        <i aria-hidden="true">{currencySymbol}</i>
        <input
          type="text"
          inputMode="numeric"
          value={typed?.which === which ? typed.text : n.toLocaleString('en-IE')}
          onFocus={(e) => {
            setTyped({ which, text: String(n) });
            requestAnimationFrame(() => e.target.select());
          }}
          onChange={(e) => setTyped({ which, text: e.target.value })}
          onBlur={commitTyped}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          aria-label={`${label} price`}
        />
      </span>
    </label>
  );

  const active = min > lo || max < hi;
  // When both handles meet at the top, the lower one must stay grabbable.
  const minOnTop = min > lo + (hi - lo) / 2;

  return (
    <div className="pr">
      <div className="pr-chart" aria-hidden="true">
        {bars.map((h, i) => {
          const start = lo + ((hi - lo) / BUCKETS) * i;
          const end = start + (hi - lo) / BUCKETS;
          const on = end > min && start <= max;
          return <span key={i} className={on ? 'on' : ''} style={{ height: `${h ? 14 + h * 86 : 4}%` }} />;
        })}
      </div>

      <div className="pr-slider" style={{ '--a': `${pct(min)}%`, '--b': `${pct(max)}%` }}>
        <div className="pr-track" />
        <input
          type="range"
          min={lo}
          max={hi}
          step={step}
          value={min}
          onChange={(e) => setMin(Number(e.target.value))}
          aria-label="Minimum price"
          aria-valuetext={formatPriceRounded(min)}
          style={{ zIndex: minOnTop ? 3 : 2 }}
        />
        <input
          type="range"
          min={lo}
          max={hi}
          step={step}
          value={max}
          onChange={(e) => setMax(Number(e.target.value))}
          aria-label="Maximum price"
          aria-valuetext={formatPriceRounded(max)}
        />
      </div>

      <div className="pr-fields">
        {field('min', min, 'Min')}
        <span className="pr-dash" aria-hidden="true" />
        {field('max', max, 'Max')}
      </div>

      <p className="pr-note" aria-live="polite">
        {inRange} {inRange === 1 ? 'piece' : 'pieces'} in this range
        {active && (
          <button type="button" onClick={() => setDraft([lo, hi])}>
            Reset
          </button>
        )}
      </p>
    </div>
  );
}
