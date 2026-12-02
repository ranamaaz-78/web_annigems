import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND, HOME } from '../../../data/site';
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText, useGSAP } from '../../../lib/gsap';
import { splitFirstSentence } from '../../../utils/text';

// VIDEO BANNER. A looping reel plays behind very large type. The chapter list under it follows the video
// (the reel shows one stone every 4 seconds) and jumps to a stone on click. Dark theme: full-bleed;
// light theme: the reel sits in a large rounded frame on the ivory page.
// A video set in the admin (home.hero.video) replaces the built-in reel.
const REEL = { desktop: '/videos/hero-reel.mp4', phone: '/videos/hero-reel-960.mp4', poster: '/videos/hero-reel-poster.webp' };
const CHAPTERS = ['Ruby', 'Sapphire', 'Emerald', 'Diamond'];
const CHAPTER_S = 4; // seconds per stone in the built-in reel

export default function Hero() {
  const root = useRef(null);
  const video = useRef(null);
  const reduced = prefersReducedMotion();
  const hero = HOME.hero ?? {};
  const custom = hero.video || null; // admin video: no chapters (we do not know its timing)
  const [playing, setPlaying] = useState(!reduced);
  const [chapter, setChapter] = useState(0);
  const [src] = useState(() => custom || (window.matchMedia('(max-width: 768px)').matches ? REEL.phone : REEL.desktop));

  // Play only while the banner is on screen (saves battery and keeps scrolling smooth).
  useEffect(() => {
    const v = video.current;
    if (!v) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && playing) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [playing]);

  // Chapter follows the video.
  useEffect(() => {
    const v = video.current;
    if (!v || custom) return undefined;
    const onTime = () => setChapter(Math.min(CHAPTERS.length - 1, Math.floor(v.currentTime / CHAPTER_S)));
    v.addEventListener('timeupdate', onTime);
    return () => v.removeEventListener('timeupdate', onTime);
  }, [custom]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };
  const jump = (i) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = i * CHAPTER_S + 0.6; // just after the swap
    setChapter(i);
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    }
  };

  useGSAP(
    () => {
      if (reduced) return undefined;
      const split = SplitText.create('.hv-title', { type: 'lines', mask: 'lines' });
      const tl = gsap.timeline({ delay: 0.85, defaults: { ease: 'expo.out' } });
      tl.from('.hv-video', { scale: 1.18, duration: 2.2 }, 0)
        .from(split.lines, { yPercent: 115, duration: 1.25, stagger: 0.12 }, 0.25)
        .from('.hv-ey, .hv-copy > *, .hv-chapters, .hv-play', { opacity: 0, y: 16, duration: 0.9, stagger: 0.07 }, 0.7);

      // Scroll: the frame eases back and rounds off while the type lifts away.
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.5 };
      gsap.to('.hv-frame', { scale: 0.9, borderRadius: 36, ease: 'none', scrollTrigger: st });
      gsap.to('.hv-content', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '60% top' } });
      return () => {
        split.revert();
        ScrollTrigger.refresh();
      };
    },
    { scope: root },
  );

  const [textLine1, textLine2] = splitFirstSentence(hero.text || 'Bespoke rings, necklaces, earrings and bracelets crafted in 18K gold. Every piece tells a story. Every stone speaks in colour.');
  const cta = hero.primaryCta ?? { label: 'Shop Collection', to: '/shop' };
  const eyebrow = (hero.eyebrow || 'Handcrafted Fine Jewelry · Since {since}').replace('{since}', BRAND.since);

  return (
    <section className="hv" ref={root} aria-label="Featured">
      <div className="hv-frame">
        <video
          ref={video}
          className="hv-video"
          src={src}
          poster={hero.videoPoster || REEL.poster}
          autoPlay={!reduced}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
        />
        <div className="hv-shade" aria-hidden="true" />

        <div className="hv-content">
          <p className="hv-ey">{eyebrow}</p>
          <h1 className="hv-title">
            {hero.titleLine1 || 'Where Gold'}
            <br />
            <em>{hero.titleLine2 || 'Meets Artistry'}</em>
          </h1>
          <div className="hv-copy">
            <p>
              {textLine1}
              {textLine2 && <> {textLine2}</>}
            </p>
            <div className="hv-ctas">
              <Link className="hv-btn" to={cta.to || '/shop'} data-magnetic>
                {cta.label || 'Shop Collection'} <i>→</i>
              </Link>
              <Link className="hv-link" to="/design-your-ring">
                Design your ring
              </Link>
            </div>
          </div>
        </div>

        <div className="hv-bar">
          <button type="button" className="hv-play" onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'}>
            {playing ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <rect x="2" y="1" width="3" height="10" rx="1" fill="currentColor" />
                <rect x="7" y="1" width="3" height="10" rx="1" fill="currentColor" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
              </svg>
            )}
          </button>
          {!custom && (
            <ol className="hv-chapters" aria-label="Stones in the film">
              {CHAPTERS.map((name, i) => (
                <li key={name} className={chapter === i ? 'on' : ''}>
                  <button type="button" onClick={() => jump(i)} aria-current={chapter === i}>
                    <b>0{i + 1}</b> {name}
                    <i className={playing ? '' : 'paused'} aria-hidden="true" key={`${i}-${chapter}`} />
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
