import { useMetalRates } from '../../hooks/useMetalRates';

const CHIP = { XAU: 'Au', XAG: 'Ag' };

// Flat list of ticker cells: spot per ounce first, then each purity per gram.
const toCells = (metals) =>
  metals.flatMap((m) => [
    { key: `${m.symbol}-oz`, symbol: m.symbol, label: `${m.name} spot`, price: m.per_oz.formatted, unit: '/oz', change: m.change_percent },
    ...m.per_gram.map((g) => ({ key: `${m.symbol}-${g.purity}`, symbol: m.symbol, label: `${m.name} ${g.purity}`, price: g.price.formatted, unit: '/g' })),
  ]);

function Row({ cells, hidden }) {
  return (
    <ul className="rb-row" aria-hidden={hidden || undefined}>
      {cells.map((c) => (
        <li className="rb-cell" key={c.key}>
          <span className={`rb-chip ${c.symbol.toLowerCase()}`}>{CHIP[c.symbol]}</span>
          <span className="rb-label">{c.label}</span>
          {/* keyed by price so a new value flashes once */}
          <span className="rb-price" key={c.price}>
            {c.price}
          </span>
          <span className="rb-unit">{c.unit}</span>
          {c.change !== undefined && (
            <span className={`rb-chg ${c.change > 0 ? 'up' : c.change < 0 ? 'down' : 'flat'}`}>
              {c.change > 0 ? '▲' : c.change < 0 ? '▼' : '•'} {Math.abs(c.change).toFixed(2)}%
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

// Live gold & silver rates: a slim full-width strip fixed above the navbar on every page.
export default function RatesBar() {
  const rates = useMetalRates();
  const cells = rates ? toCells(rates.metals) : [];
  const time = rates && new Date(rates.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="rb" role="region" aria-label="Live gold and silver rates">
      <div className={`rb-live${rates?.stale ? ' stale' : ''}`} title={time ? `Updated ${time}` : undefined}>
        <i />
        <span>{rates?.stale ? 'Delayed' : 'Live rates'}</span>
        {time && <small>{time}</small>}
      </div>
      <div className="rb-view">
        {cells.length ? (
          <div className="rb-track">
            <Row cells={cells} />
            {/* second copy makes the loop seamless */}
            <Row cells={cells} hidden />
          </div>
        ) : (
          <span className="rb-wait">Fetching today&apos;s gold and silver prices…</span>
        )}
      </div>
    </div>
  );
}
