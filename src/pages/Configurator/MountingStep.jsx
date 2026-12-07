import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPriceRounded } from '../../utils/format';
import GemIcon from './GemIcon';
import { comboImage } from './studioData';

const METALS = { yellow: 'Yellow gold', rose: 'Rose gold', white: 'White gold' };

// Step 1: a compact gallery of mountings. The whole tile selects; the stone dots preview the setting
// with that stone. A metal filter appears once the mountings come in more than one gold colour.
function MountingCard({ m, selected, onSelect, configPrice, eager }) {
  const [peek, setPeek] = useState(null);
  const shown = peek ? comboImage(m, peek) : m.thumb;

  return (
    <article className={`mt-card${selected ? ' sel' : ''}`}>
      <button type="button" className="mt-hit" onClick={() => onSelect(m)} aria-pressed={selected} aria-label={`${m.name}, ${m.metal}`} />
      <div className="mt-media" style={{ '--glow': peek?.glow || 'rgba(201,168,76,.16)' }}>
        <img key={shown} src={shown} alt="" loading={eager ? 'eager' : 'lazy'} draggable="false" />
        <span className="mt-check" aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        {m.stones.length > 0 && (
          <div className="mt-stones" onMouseLeave={() => setPeek(null)}>
            {m.stones.map((s) => (
              <button
                key={s.id}
                type="button"
                className={peek?.id === s.id ? 'on' : ''}
                onMouseEnter={() => setPeek(s)}
                onFocus={() => setPeek(s)}
                onBlur={() => setPeek(null)}
                onClick={() => setPeek((p) => (p?.id === s.id ? null : s))}
                aria-label={`Preview ${m.name} with ${s.name}`}
                title={s.name}
              >
                <GemIcon stone={s} size={16} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-body">
        <p className="mt-metal">
          <i className={`mt-swatch ${m.metalColor}`} aria-hidden="true" />
          {m.metal}
        </p>
        <h3 className="mt-name">{m.name}</h3>
        <p className="mt-type">{[m.setting, m.goldWeightG && `${m.goldWeightG} g gold`].filter(Boolean).join(' · ')}</p>
        <div className="mt-foot">
          <span className="mt-price">
            <small>From</small> {formatPriceRounded(configPrice(m.fromPrice))}
          </span>
          {m.product?.reviews > 0 && (
            <span className="mt-rating" title={`${m.product.reviews} reviews`}>
              ★ {m.product.rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function MountingStep({ list, selected, onSelect, configPrice }) {
  const [metal, setMetal] = useState('all');
  if (!list.length) {
    return (
      <div className="st-empty">
        <p>Our mountings are being restocked. Please check back soon.</p>
        <Link className="btn-ghost" to="/shop">
          Browse the collection
        </Link>
      </div>
    );
  }
  const metals = [...new Set(list.map((m) => m.metalColor))];
  const shown = metal === 'all' ? list : list.filter((m) => m.metalColor === metal);

  return (
    <div className="mt">
      <div className="mt-tools">
        <p className="mt-count">
          {shown.length} {shown.length === 1 ? 'setting' : 'settings'}
        </p>
        {metals.length > 1 && (
          <div className="mt-filter" role="group" aria-label="Filter by metal">
            {['all', ...metals].map((id) => (
              <button key={id} type="button" className={metal === id ? 'on' : ''} aria-pressed={metal === id} onClick={() => setMetal(id)}>
                {id !== 'all' && <i className={`mt-swatch ${id}`} aria-hidden="true" />}
                {id === 'all' ? 'All metals' : METALS[id] ?? id}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-grid">
        {shown.map((m, i) => (
          <MountingCard key={m.id} m={m} selected={selected?.id === m.id} onSelect={onSelect} configPrice={configPrice} eager={i < 4} />
        ))}
      </div>
    </div>
  );
}
