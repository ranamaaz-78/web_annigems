import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HOME } from '../../../data/site';
import { PRODUCTS } from '../../../data/products';
import { TESTIMONIALS } from '../../../data/testimonials';
import { prefersReducedMotion } from '../../../lib/gsap';

const STORY_MS = 8000;

// The piece a client bought: a catalogue product when the name matches, else a custom ring.
const pieceFor = (t) => {
  const name = (t.product || '').toLowerCase();
  if (/custom|design/i.test(name)) return { name: t.product, to: '/design-your-ring', image: null };
  // longest matching name first, so "Lumiere Diamond Solitaire" wins over a shorter name inside it
  const p = [...PRODUCTS]
    .sort((a, b) => b.name.length - a.name.length)
    .find((x) => name && (name === x.name.toLowerCase() || name.includes(x.name.toLowerCase())));
  if (p) return { name: p.name, to: `/product/${p.id}`, image: p.thumb || p.image };
  return t.product ? { name: t.product, to: '/shop', image: null } : null;
};

// CLIENT STORIES: one story at a time, told large. The list of clients on the left picks a story (and shows
// the time left on the current one); the summary above it is the average rating across our reviews.
export default function Testimonials() {
  const list = TESTIMONIALS;
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef(null);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);
  const playing = visible && !hold && !reduced && list.length > 1;
  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % list.length), STORY_MS);
    return () => clearTimeout(t);
  }, [playing, active, list.length]);

  if (!list.length) return null;
  const t = list[active];
  const piece = pieceFor(t);
  const reviews = PRODUCTS.reduce((n, p) => n + (p.reviews || 0), 0);
  const rated = PRODUCTS.filter((p) => p.reviews > 0);
  const avg = rated.length
    ? rated.reduce((n, p) => n + p.rating * p.reviews, 0) / Math.max(1, reviews)
    : list.reduce((n, x) => n + (x.rating || 5), 0) / list.length;

  return (
    <section className={`cst${playing ? '' : ' is-held'}`} ref={root} style={{ '--story-ms': `${STORY_MS}ms` }} onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)} onPointerLeave={() => setHold(false)}>
      <div className="cst-inner">
        <div className="cst-side">
          <p className="cst-ey">
            <i aria-hidden="true" />
            {HOME.testimonialsSection?.eyebrow || 'Client Stories'}
          </p>
          <h2 className="cst-title">
            {(HOME.testimonialsSection?.title || 'What Our Clients Say').replace(/\s+(\S+)$/, '')} <em>{(HOME.testimonialsSection?.title || 'What Our Clients Say').split(/\s+/).pop()}</em>
          </h2>
          <div className="cst-score">
            <b>{avg.toFixed(1)}</b>
            <div>
              <span className="cst-stars" aria-label={`${avg.toFixed(1)} out of 5`}>
                ★★★★★
              </span>
              <small>{reviews > 0 ? `Average from ${reviews.toLocaleString('en-IE')} verified reviews` : 'From our clients'}</small>
            </div>
          </div>
          <ol className="cst-list" aria-label="Clients">
            {list.map((x, i) => (
              <li key={x.name} className={i === active ? 'on' : ''}>
                <button type="button" onClick={() => setActive(i)} aria-current={i === active}>
                  <span className="cst-av">{x.initials}</span>
                  <span className="cst-who">
                    <b>{x.name}</b>
                    <small>{x.location}</small>
                  </span>
                  <i aria-hidden="true" key={`${i}-${active}`} />
                </button>
              </li>
            ))}
          </ol>
        </div>

        <figure className="cst-story" key={active} aria-live="polite">
          <span className="cst-mark" aria-hidden="true">
            &ldquo;
          </span>
          <div className="cst-rating" aria-label={`${t.rating} out of 5 stars`}>
            {'★'.repeat(t.rating || 5)}
          </div>
          <blockquote className="cst-quote">{t.text}</blockquote>
          <figcaption className="cst-by">
            <span className="cst-av lg">{t.initials}</span>
            <span>
              <b>{t.name}</b>
              <small>{t.location} · Verified client</small>
            </span>
          </figcaption>
          {piece && (
            <Link className="cst-piece" to={piece.to}>
              {piece.image ? (
                <img src={piece.image} alt="" loading="lazy" />
              ) : (
                <span className="cst-piece-ph" aria-hidden="true">
                  ✦
                </span>
              )}
              <span>
                <small>Their piece</small>
                <b>{piece.name}</b>
              </span>
              <i aria-hidden="true">→</i>
            </Link>
          )}
          <div className="cst-count" aria-hidden="true">
            <b>0{active + 1}</b> / 0{list.length}
          </div>
        </figure>
      </div>
    </section>
  );
}
