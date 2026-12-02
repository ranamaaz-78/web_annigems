import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { BRAND } from '../../data/site';
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap';
import { introGate, introReady, onIntroProgress } from '../../lib/introGate';

// The intro belongs to the page the visitor lands on. Once they navigate away it never plays again.
let introPath = null;
let introDone = false;

const MIN_SHOW_MS = 700; // the loader never just flickers
const MAX_WAIT_MS = 4500; // and never traps anyone on a slow connection

// First load: a gold curtain with the brand and a thin progress line. On the home page it waits until the
// banner video can play (the banner reports its buffering through introGate); elsewhere it lifts right away.
// Later page changes are a short opacity fade (opacity only, so fixed bars inside <main> never jump).
export default function PageTransition() {
  const curtain = useRef(null);
  const { pathname } = useLocation();

  useGSAP(
    () => {
      const main = document.querySelector('.app-main'); // outside this component's scope, so pass the element
      if (prefersReducedMotion()) {
        gsap.set(curtain.current, { autoAlpha: 0 });
        introReady();
        return undefined;
      }
      introPath ??= pathname;
      // Same path on both StrictMode runs, so the intro survives the double effect in development.
      if (!introDone && pathname === introPath) {
        let cancelled = false;
        const started = performance.now();
        const waitForBanner = pathname === '/';
        gsap.set(curtain.current, { autoAlpha: 1, yPercent: 0 });
        gsap.set(main, { opacity: 0 });
        const quick = gsap.quickTo('.pt-bar i', 'scaleX', { duration: 0.5, ease: 'power2.out' });
        const bar = (p) => quick(0.32 + 0.68 * p); // the boot screen already filled the first third
        gsap.set('.pt-bar i', { scaleX: 0.32 });
        const off = onIntroProgress((p) => bar(p));
        bar(introGate.progress);

        const lift = () => {
          if (cancelled) return;
          off();
          bar(1);
          introReady(); // also releases the banner when we stopped waiting for it
          gsap
            .timeline({ delay: 0.25 })
            .to(curtain.current, { yPercent: -100, duration: 0.85, ease: 'expo.inOut' })
            .set(curtain.current, { autoAlpha: 0 });
          gsap.to(main, { opacity: 1, duration: 0.6, delay: 0.45, ease: 'power2.out', clearProps: 'opacity' });
        };
        const limit = new Promise((r) => setTimeout(r, waitForBanner ? MAX_WAIT_MS : 0));
        Promise.race([waitForBanner ? introGate.ready : Promise.resolve(), limit]).then(() => {
          setTimeout(lift, Math.max(0, MIN_SHOW_MS - (performance.now() - started)));
        });
        return () => {
          cancelled = true;
          off();
        };
      }
      introDone = true;
      introReady();
      gsap.set(curtain.current, { autoAlpha: 0 });
      gsap.fromTo(main, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out', clearProps: 'opacity' });
      return undefined;
    },
    { scope: curtain, dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <div className="page-transition" ref={curtain} aria-hidden="true">
      <div className="pt-box">
        <span className="pt-mark pt-logo">✦</span>
        <span className="pt-name">{BRAND.name}</span>
        <span className="pt-bar">
          <i />
        </span>
      </div>
    </div>
  );
}
