import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '../../../data/products';

// The four signature stones as a gallery of tall panels. Click a closed panel to open it and read the stone's
// story; click the open panel (or its button) to see that stone in the shop. Phones show every story, so a tap goes straight to the shop.
const STONES = [
  { id: 'ruby', name: 'Ruby', filter: 'Ruby', color: '#c0262d', image: '/images/w800/ring1_ruby.webp', month: 'July', line: 'The stone of passion', text: 'Deep crimson from the Mogok Valley, worn for love and courage.' },
  { id: 'sapphire', name: 'Sapphire', filter: 'Sapphire', color: '#1f4fb4', image: '/images/w800/ring2_sapphire.webp', month: 'September', line: 'The stone of royalty', text: 'Ceylon blue with a velvet glow, a symbol of wisdom and loyalty.' },
  { id: 'emerald', name: 'Emerald', filter: 'Emerald', color: '#0b8a62', image: '/images/w800/ring1_emerald.webp', month: 'May', line: 'The stone of renewal', text: 'The finest Colombian green, alive with its own inner garden.' },
  { id: 'diamond', name: 'Diamond', filter: 'Diamond', color: '#9fc3e6', image: '/images/w800/ring1_diamond.webp', month: 'April', line: 'The eternal classic', text: 'D-colour brilliance, GIA certified, made to be worn forever.' },
];

const isPhone = () => window.matchMedia('(max-width: 700px)').matches;

const countFor = (filter) => PRODUCTS.filter((p) => (p.stone ?? '').toLowerCase().includes(filter.toLowerCase())).length;

export default function ShopByStone() {
  const [active, setActive] = useState(0);

  return (
    <section className="sbs">
      <div className="sbs-head">
        <div>
          <p className="sbs-ey" data-reveal="fade">
            Signature gemstones
          </p>
          <h2 className="sbs-title" data-split>
            Shop by <em>stone</em>
          </h2>
        </div>
        <p className="sbs-intro" data-reveal="up">
          Four stones, hand-selected and certified. Every piece we make begins with one of them.
        </p>
      </div>

      <div className="sbs-gallery">
        {STONES.map((s, i) => {
          const n = countFor(s.filter);
          return (
            <Link
              key={s.id}
              to={`/shop?stone=${encodeURIComponent(s.filter)}`}
              className={`sbs-panel${active === i ? ' on' : ''}`}
              style={{ '--stone': s.color }}
              aria-expanded={active === i}
              aria-label={active === i ? `${s.name}: see ${n} ${n === 1 ? 'piece' : 'pieces'}` : `${s.name}: open`}
              onClick={(e) => {
                if (active !== i && !isPhone()) {
                  e.preventDefault(); // first click only opens the panel
                  setActive(i);
                }
              }}
            >
              <img src={s.image} alt={`${s.name} ring`} loading="lazy" decoding="async" />
              <span className="sbs-tint" aria-hidden="true" />
              <span className="sbs-num" aria-hidden="true">
                0{i + 1}
              </span>
              <span className="sbs-vert" aria-hidden="true">
                {s.name}
              </span>
              <span className="sbs-body">
                <span className="sbs-month">Birthstone of {s.month}</span>
                <span className="sbs-name">{s.name}</span>
                <span className="sbs-line">{s.line}</span>
                <span className="sbs-text">{s.text}</span>
                <span className="sbs-cta">
                  Explore {n} {n === 1 ? 'piece' : 'pieces'} <i>→</i>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
