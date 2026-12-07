import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SizeChart from '../../components/common/SizeChart';
import { formatPrice } from '../../utils/format';
import GemIcon from './GemIcon';
import { comboImage, offersStone, sizeRow } from './studioData';

// Step 2: gemstone and ring size side by side with a live preview of the finished ring and its price.

function Preview({ ring, stone, stones, onChangeMounting }) {
  const images = [ring.image, ...stones.map((s) => comboImage(ring, s))].filter(Boolean);
  const unique = [...new Set(images)];
  const active = comboImage(ring, stone);

  // Warm the cache so switching stones is instant.
  useEffect(() => {
    unique.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [unique.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="cz-preview">
      <div className="cz-stage" style={{ '--glow': stone?.glow || 'rgba(201,168,76,.2)' }}>
        <div className="cz-stage-glow" aria-hidden="true" />
        {unique.map((src) => (
          <img key={src} src={src} alt={src === active ? `${ring.name}${stone ? ` with ${stone.name}` : ''}` : ''} aria-hidden={src !== active} className={src === active ? 'on' : ''} draggable="false" />
        ))}
        <span className="cz-live">
          <i /> Live preview
        </span>
        <div className="cz-cap">
          <p className="cz-name">
            {ring.name}
            {stone ? <em> with {stone.name}</em> : <em> · choose a stone</em>}
          </p>
          <ul className="cz-chips">
            <li>{ring.metal || `${ring.karat}K Gold`}</li>
            {ring.goldWeightG ? <li>{ring.goldWeightG} g gold</li> : null}
            {stone?.carat ? <li>{stone.carat} ct</li> : null}
            {stone?.origin ? <li>{stone.origin}</li> : null}
          </ul>
        </div>
      </div>
      <div className="cz-mount">
        <img src={ring.thumb} alt="" />
        <div>
          <span>Your mounting</span>
          <strong>{ring.name}</strong>
          <small>{ring.type || ring.setting}</small>
        </div>
        <button type="button" onClick={onChangeMounting}>
          Change
        </button>
      </div>
    </div>
  );
}

function StonePicker({ ring, stones, selected, onChoose }) {
  return (
    <div className="cz-stones" role="radiogroup" aria-label="Gemstone">
      {stones.map((s) => {
        const ok = offersStone(ring, s);
        const on = selected?.id === s.id;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={!ok}
            className={`cz-stone${on ? ' sel' : ''}`}
            style={{ '--c': s.color }}
            onClick={() => onChoose(s)}
          >
            <span className="cz-stone-pic">{s.picture ? <img src={s.picture} alt="" /> : <GemIcon stone={s} size={52} />}</span>
            <span className="cz-stone-body">
              <span className="cz-stone-name">{s.name}</span>
              <span className="cz-stone-meta">{[s.carat && `${s.carat} ct`, s.origin].filter(Boolean).join(' · ')}</span>
              <span className="cz-stone-row">
                {ok ? <b>+{formatPrice(s.gemPrice)}</b> : <b className="na">Not offered on this mounting</b>}
                {s.rarity && <i className={`cz-rarity ${s.rarity.toLowerCase()}`}>{s.rarity}</i>}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function SizeGuide({ onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="cz-guide" role="dialog" aria-modal="true" aria-label="Ring size guide">
      <button type="button" className="cz-guide-bg" onClick={onClose} aria-label="Close size guide" />
      <div className="cz-guide-card" data-lenis-prevent>
        <div className="cz-guide-head">
          <h3>Find your size</h3>
          <button type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <SizeChart />
        <p className="cz-guide-note">Between two sizes? Choose the larger one. We resize free within 60 days.</p>
      </div>
    </div>
  );
}

function SizePicker({ sizes, selected, onChoose }) {
  const [guide, setGuide] = useState(false);
  const row = selected ? sizeRow(selected) : null;
  return (
    <>
      <div className="cz-sizes" role="radiogroup" aria-label="US ring size">
        {sizes.map((v) => (
          <button key={v} type="button" role="radio" aria-checked={selected === v} className={`cz-size${selected === v ? ' sel' : ''}`} onClick={() => onChoose(v)}>
            {v}
          </button>
        ))}
      </div>
      <div className="cz-size-foot">
        <span>
          {row ? (
            <>
              US {selected} · {row.diameter} across · {row.circumference} around
            </>
          ) : selected ? (
            <>US {selected} selected</>
          ) : (
            'Not sure? Pick your best guess, free resizing within 60 days.'
          )}
        </span>
        <button type="button" className="cz-link" onClick={() => setGuide(true)}>
          Size guide
        </button>
      </div>
      {guide && <SizeGuide onClose={() => setGuide(false)} />}
    </>
  );
}

function Summary({ ring, stone, size, price, perOz, isB2B, ringPercent, error, ready, added, cta, onCta, restart, delivery }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`cz-sum${ready ? ' ready' : ''}`}>
      <p className="cz-sum-title">Your ring</p>
      <dl className="cz-lines">
        <div>
          <dt>
            {ring.name}
            <small>
              Mounting · {ring.karat}K gold
              <button type="button" className="cz-link" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
                {open ? 'Hide' : 'Details'}
              </button>
            </small>
          </dt>
          <dd>{formatPrice(price.gold + price.craft)}</dd>
        </div>
        {open && (
          <div className="cz-sub">
            <div>
              <dt>
                Gold · {ring.goldWeightG} g at {formatPrice(perOz)}/oz
              </dt>
              <dd>{formatPrice(price.gold)}</dd>
            </div>
            <div>
              <dt>Craftsmanship &amp; setting</dt>
              <dd>{formatPrice(price.craft)}</dd>
            </div>
          </div>
        )}
        <div className={stone ? '' : 'todo'}>
          <dt>
            {stone ? stone.name : 'Gemstone'}
            <small>{stone ? [stone.carat && `${stone.carat} ct`, stone.rarity].filter(Boolean).join(' · ') : 'Not chosen yet'}</small>
          </dt>
          <dd>{stone ? formatPrice(price.gem) : '—'}</dd>
        </div>
        <div className={size ? '' : 'todo'}>
          <dt>
            Ring size<small>{size ? `US ${size}` : 'Not chosen yet'}</small>
          </dt>
          <dd>{size ? 'Included' : '—'}</dd>
        </div>
        {isB2B && price.retail > price.total && (
          <div className="b2b">
            <dt>Business pricing ({ringPercent}% off)</dt>
            <dd>−{formatPrice(price.retail - price.total)}</dd>
          </div>
        )}
      </dl>
      <div className="cz-total">
        <span>{stone ? 'Total' : 'Total so far'}</span>
        <strong>
          {isB2B && price.retail > price.total && <s>{formatPrice(price.retail)}</s>}
          {formatPrice(price.total)}
        </strong>
      </div>
      <p className="cz-rate">Priced live on today&apos;s gold rate{perOz ? ` · ${formatPrice(perOz)}/oz` : ''}</p>
      {error && <p className="field-error">{error}</p>}
      <button type="button" className={`btn-gold cz-cta${added ? ' done' : ''}`} onClick={onCta} disabled={Boolean(error)}>
        {cta}
      </button>
      <p className="cz-note">
        Handcrafted in {delivery} · Insured delivery
        {added && (
          <>
            {' · '}
            <button type="button" className="cz-link" onClick={restart}>
              Design another
            </button>
          </>
        )}
      </p>
    </div>
  );
}

const TRUST = [
  ['Certified stones', 'Every stone graded and documented'],
  ['Free resizing', 'Within 60 days of delivery'],
  ['Made to order', 'Handcrafted in our atelier'],
];

export default function CustomizeStep(props) {
  const { ring, stone, size, stones, onStone, onSize, onChangeMounting } = props;
  return (
    <div className="cz">
      <Preview ring={ring} stone={stone} stones={stones} onChangeMounting={onChangeMounting} />
      <div className="cz-side">
        <section className="cz-block" aria-labelledby="cz-gem">
          <header>
            <span className="cz-n">A</span>
            <div>
              <h2 id="cz-gem">Choose your gemstone</h2>
              <p>Each stone is hand-selected and set by our master jewellers.</p>
            </div>
            {stone && <span className="cz-done">✓ {stone.name}</span>}
          </header>
          <StonePicker ring={ring} stones={stones} selected={stone} onChoose={onStone} />
        </section>

        <section className="cz-block" aria-labelledby="cz-size">
          <header>
            <span className="cz-n">B</span>
            <div>
              <h2 id="cz-size">Select your ring size</h2>
              <p>US sizes. Size does not change the price.</p>
            </div>
            {size && <span className="cz-done">✓ US {size}</span>}
          </header>
          <SizePicker sizes={ring.sizes} selected={size} onChoose={onSize} />
        </section>

        <Summary {...props} />

        <ul className="cz-trust">
          {TRUST.map(([t, d]) => (
            <li key={t}>
              <strong>{t}</strong>
              <span>{d}</span>
            </li>
          ))}
        </ul>
        <p className="cz-help">
          Want something more personal? <Link to="/contact">Talk to our jewellers</Link>
        </p>
      </div>
    </div>
  );
}
