import Lenis from 'lenis';
import { useEffect } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '../lib/gsap';
import { setLenis } from '../lib/lenis';

// Lenis smooth scrolling driven by the GSAP ticker so ScrollTrigger stays in sync.
// Expo-out easing gives the long, soft landing; while the page moves, <html> carries `is-scrolling`
// so hover effects under the pointer do not fire (see animations.css): the page has one job per frame.
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const root = document.documentElement;
    const lenis = new Lenis({
      duration: 1.3,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    setLenis(lenis);

    let idle;
    lenis.on('scroll', () => {
      ScrollTrigger.update();
      root.classList.add('is-scrolling');
      clearTimeout(idle);
      idle = setTimeout(() => root.classList.remove('is-scrolling'), 140);
    });

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      clearTimeout(idle);
      root.classList.remove('is-scrolling');
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);
}
