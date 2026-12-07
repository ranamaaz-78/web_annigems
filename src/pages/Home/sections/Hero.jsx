import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND, HOME } from '../../../data/site';
import { PRODUCTS } from '../../../data/products';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../../lib/gsap';
import { introGate, introReady, reportIntroProgress } from '../../../lib/introGate';
import { formatPriceRounded } from '../../../utils/format';

// HERO — full-screen campaign slider, in the manner of the big jewellery houses' homepages: each slide is one
// collection told with a large photograph and editorial type. Two kinds of slide:
//  - "scene": a lifestyle photograph fills the screen, type sits over a soft shade;
//  - "piece": a jewel shot on black fills the right side and melts into the page, type on the left.
// A new slide wipes in like a curtain over the last one while its photo settles from a slow zoom.
// The bottom bar names every collection, shows the time left on the current one and jumps on click.
const SLIDE_MS = 7000;
const img = (name, w) => `/images/campaign/${name}-${w}.webp`;

const fromPrice = (cat) => {
  const prices = PRODUCTS.filter((p) => p.category === cat && p.price > 0).map((p) => p.price);
  return prices.length ? `From ${formatPriceRounded(Math.min(...prices))}` : null;
};

function buildSlides(hero) {
  return [
    {
      id: 'signature',
      kind: 'scene',
      label: 'Signature',
      image: 'signature',
      widths: [1000, 1920],
      eyebrow: (hero.eyebrow || 'Handcrafted Fine Jewelry · Since {since}').replace('{since}', BRAND.since).replace(/\s*·\s*Since\s*$/, ''),
      lines: [hero.titleLine1 || 'Where Gold', hero.titleLine2 || 'Meets Artistry'],
      text: hero.text || 'Rings, necklaces, earrings and bracelets crafted in 18K gold and set with certified stones.',
      cta: { label: hero.primaryCta?.label || 'Shop Collection', to: hero.primaryCta?.to || '/shop' },
      link: { label: 'Design your ring', to: '/design-your-ring' },
      focus: '62% 50%',
    },
    {
      id: 'necklaces',
      kind: 'piece',
      label: 'Necklaces',
      image: 'necklace',
      widths: [640, 1100],
      eyebrow: 'The Necklace Edit',
      lines: ['Close to', 'the heart'],
      text: 'Pendants and fine chains in 18K gold, from a single diamond to a Burmese ruby drop.',
      cta: { label: 'Shop necklaces', to: '/shop?cat=necklaces' },
      note: fromPrice('necklaces'),
      tint: '#c0392b',
      pieces: { main: 'n2', alt: 'n1' },
    },
    {
      id: 'earrings',
      kind: 'piece',
      label: 'Earrings',
      image: 'earrings',
      widths: [640, 1100],
      eyebrow: 'Earrings',
      lines: ['Light that', 'moves with you'],
      text: 'Studs, drops and chandeliers that catch every turn of the head.',
      cta: { label: 'Shop earrings', to: '/shop?cat=earrings' },
      note: fromPrice('earrings'),
      tint: '#2f5fd0',
      pieces: { main: 'e2', alt: 'e1' },
    },
    {
      id: 'bracelets',
      kind: 'piece',
      label: 'Bracelets',
      image: 'bracelet',
      widths: [640, 1100],
      eyebrow: 'Bracelets & Bangles',
      lines: ['Made to be', 'worn every day'],
      text: 'Tennis bracelets and sapphire bangles, set by hand stone by stone.',
      cta: { label: 'Shop bracelets', to: '/shop?cat=bracelets' },
      note: fromPrice('bracelets'),
      tint: '#c9a84c',
      pieces: { main: 'b2', alt: 'b1', fit: 'contain' }, // the bangle runs edge to edge: show all of it
    },
    {
      id: 'bespoke',
      kind: 'scene',
      label: 'Bespoke',
      image: 'atelier',
      widths: [1000, 1920],
      eyebrow: 'The Atelier',
      lines: ['Your ring,', 'made by hand'],
      text: 'Choose the setting, the stone and the size. Our jewellers craft it for you in four to six weeks.',
      cta: { label: 'Design your ring', to: '/design-your-ring' },
      link: { label: 'Our story', to: '/about' },
      focus: '58% 40%',
    },
  ];
}

const product = (id) => PRODUCTS.find((p) => p.id === id || p.slug === id) ?? null;

function Tag({ p, live }) {
  if (!p) return null;
  return (
    <Link className="hs-tag" to={`/product/${p.id}`} tabIndex={live ? 0 : -1}>
      <span>{p.name}</span>
      <b>{formatPriceRounded(p.price)}</b>
    </Link>
  );
}

// "piece" slides: an editorial collage. A tall arched photograph of the hero piece, a mood shot of the
// collection and a second piece, overlapping like a magazine spread, over the collection's name set large.
function Collage({ s, live, load }) {
  const main = product(s.pieces?.main);
  const alt = product(s.pieces?.alt);
  return (
    <div className="hs-collage">
      <span className="hs-word" aria-hidden="true">
        {s.label}
      </span>
      <figure className={`hs-fig hs-main${s.pieces?.fit === 'contain' ? ' fit' : ''}`}>
        <div className="hs-frame">
          {load && <img src={img(s.image, 1100)} srcSet={`${img(s.image, 640)} 640w, ${img(s.image, 1100)} 1100w`} sizes="(max-width: 900px) 62vw, 30vw" alt={main?.name || ''} draggable="false" />}
        </div>
        <Tag p={main} live={live} />
      </figure>
      <figure className="hs-fig hs-mood">
        <div className="hs-frame">
          {load && <img src={img(`${s.image}-mood`, 640)} srcSet={`${img(`${s.image}-mood`, 400)} 400w, ${img(`${s.image}-mood`, 640)} 640w`} sizes="(max-width: 900px) 30vw, 15vw" alt="" draggable="false" />}
        </div>
      </figure>
      <figure className="hs-fig hs-alt">
        <div className="hs-frame">
          {load && <img src={img(`${s.image}-alt`, 700)} srcSet={`${img(`${s.image}-alt`, 420)} 420w, ${img(`${s.image}-alt`, 700)} 700w`} sizes="(max-width: 900px) 30vw, 14vw" alt={alt?.name || ''} draggable="false" />}
        </div>
        <Tag p={alt} live={live} />
      </figure>
    </div>
  );
}

// The first slide carries the page's h1; the others are h2.
const Heading = ({ level, ...props }) => (level === 1 ? <h1 {...props} /> : <h2 {...props} />);

export default function Hero() {
  const root = useRef(null);
  const reduced = prefersReducedMotion();
  const [slides] = useState(() => buildSlides(HOME.hero ?? {}));
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(null);
  const [ready, setReady] = useState(false); // intro done: type may show
  const [loaded, setLoaded] = useState(1); // slides whose photos may load (the rest follow the first)
  const [hold, setHold] = useState(false);
  const [visible, setVisible] = useState(true);
  const touch = useRef(null);

  const go = (i) => {
    const n = (i + slides.length) % slides.length;
    if (n === active) return;
    setPrev(active);
    setActive(n);
    setLoaded(slides.length);
  };

  // Loader: wait for the first photograph only.
  const onFirst = () => {
    reportIntroProgress(1);
    introReady();
  };
  useEffect(() => {
    reportIntroProgress(0.3);
    const first = root.current?.querySelector('.hs-slide img');
    if (first?.complete && first.naturalWidth) onFirst();
    let alive = true;
    introGate.ready.then(() => {
      if (!alive) return;
      setTimeout(() => setReady(true), reduced ? 0 : 350);
      setTimeout(() => setLoaded(slides.length), 1200);
    });
    return () => {
      alive = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Autoplay while on screen, visible, and not being looked at.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
  const playing = ready && !reduced && !hold && visible;
  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => go(active + 1), SLIDE_MS);
    return () => clearTimeout(t);
  }, [playing, active]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll: the slide drifts down and the type lifts away.
  useGSAP(
    () => {
      if (reduced) return undefined;
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 };
      gsap.to('.hs-stack', { yPercent: 14, ease: 'none', scrollTrigger: st });
      gsap.to('.hs-copies', { yPercent: -20, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '65% top' } });
      return () => ScrollTrigger.refresh();
    },
    { scope: root },
  );

  // Swipe on touch screens.
  const onTouchStart = (e) => {
    touch.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touch.current == null) return;
    const dx = e.changedTouches[0].clientX - touch.current;
    touch.current = null;
    if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
  };

  return (
    <section
      className={`hs${ready ? ' is-ready' : ''}${playing ? '' : ' is-held'}`}
      ref={root}
      aria-roledescription="carousel"
      aria-label="Collections"
      style={{ '--slide-ms': `${SLIDE_MS}ms` }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="hs-stack">
        {slides.map((s, i) => (
          <div
            key={s.id}
            className={`hs-slide ${s.kind}${i === active ? ' on' : ''}${i === prev ? ' prev' : ''}`}
            style={{ '--tint': s.tint || 'transparent', '--focus': s.focus || '50% 50%' }}
            aria-hidden={i !== active}
          >
            {s.kind === 'piece' ? (
              <Collage s={s} live={i === active} load={i < loaded} />
            ) : (
            <div className="hs-media">
              {i < loaded && (
                <img
                  src={img(s.image, s.widths[1])}
                  srcSet={`${img(s.image, s.widths[0])} ${s.widths[0]}w, ${img(s.image, s.widths[1])} ${s.widths[1]}w`}
                  sizes={s.kind === 'scene' ? '(max-width: 900px) 200vw, 100vw' : '(max-width: 900px) 100vw, 56vw'}
                  alt=""
                  draggable="false"
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  decoding={i === 0 ? 'sync' : 'async'}
                  onLoad={i === 0 ? onFirst : undefined}
                />
              )}
            </div>
            )}
            <div className="hs-shade" />
          </div>
        ))}
      </div>

      <div className="hs-copies">
        {slides.map((s, i) => (
          <div key={s.id} className={`hs-copy ${s.kind}${i === active ? ' on' : ''}`} aria-hidden={i !== active}>
            <p className="hs-ey">
              <span>0{i + 1}</span>
              <i aria-hidden="true" />
              {s.eyebrow}
            </p>
            <Heading level={i === 0 ? 1 : 2} className="hs-title">
              {s.lines.map((line, l) => (
                <span className="hs-line" key={line}>
                  <span style={{ transitionDelay: `${0.25 + l * 0.1}s` }}>{l === 1 ? <em>{line}</em> : line}</span>
                </span>
              ))}
            </Heading>
            <p className="hs-text">{s.text}</p>
            <div className="hs-ctas">
              <Link className="hs-btn" to={s.cta.to} tabIndex={i === active ? 0 : -1} data-magnetic>
                {s.cta.label} <i aria-hidden="true">→</i>
              </Link>
              {s.link && (
                <Link className="hs-link" to={s.link.to} tabIndex={i === active ? 0 : -1}>
                  {s.link.label}
                </Link>
              )}
              {s.note && <span className="hs-note">{s.note}</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="hs-bar" onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)} onPointerLeave={() => setHold(false)}>
        <div className="hs-count" aria-live="polite">
          <b>0{active + 1}</b>
          <span>/ 0{slides.length}</span>
        </div>
        <ol className="hs-nav">
          {slides.map((s, i) => (
            <li key={s.id} className={i === active ? 'on' : ''}>
              <button type="button" onClick={() => go(i)} aria-current={i === active} aria-label={`Show ${s.label}`}>
                <span>{s.label}</span>
                <i aria-hidden="true" key={`${i}-${active}`} />
              </button>
            </li>
          ))}
        </ol>
        <div className="hs-arrows">
          <button type="button" onClick={() => go(active - 1)} aria-label="Previous collection">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" onClick={() => go(active + 1)} aria-label="Next collection">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
