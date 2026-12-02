import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap';

// The intro belongs to the page the visitor lands on. Once they navigate away it never plays again.
let introPath = null;
let introDone = false;

// Gold curtain lifts once when the site opens; later page changes are a short opacity fade
// (opacity only: no layout, no transform on <main>, so fixed bars inside it never jump).
export default function PageTransition() {
  const curtain = useRef(null);
  const { pathname } = useLocation();

  useGSAP(
    () => {
      const main = document.querySelector('.app-main'); // outside this component's scope, so pass the element
      if (prefersReducedMotion()) {
        gsap.set(curtain.current, { autoAlpha: 0 });
        return undefined;
      }
      introPath ??= pathname;
      // Same path on both StrictMode runs, so the intro survives the double effect in development.
      if (!introDone && pathname === introPath) {
        const tl = gsap.timeline();
        tl.set(curtain.current, { autoAlpha: 1, yPercent: 0 })
          .from('.pt-logo', { opacity: 0, y: 10, duration: 0.3, ease: 'power2.out' })
          .to(curtain.current, { yPercent: -100, duration: 0.7, ease: 'expo.inOut' }, '+=0.08')
          .set(curtain.current, { autoAlpha: 0 });
        gsap.from(main, { opacity: 0, duration: 0.7, delay: 0.45, ease: 'power2.out', clearProps: 'opacity' });
        return undefined;
      }
      introDone = true;
      gsap.set(curtain.current, { autoAlpha: 0 });
      gsap.fromTo(main, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out', clearProps: 'opacity' });
      return undefined;
    },
    { scope: curtain, dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <div className="page-transition" ref={curtain} aria-hidden="true">
      <span className="pt-logo">✦</span>
    </div>
  );
}
