// Tells the first-load curtain (PageTransition) when the home banner is ready, and how far it has loaded.
// The banner reports progress while its video buffers; the curtain shows it and lifts when ready()
// is called (or after a time limit, so a slow network never traps the visitor behind the loader).
let resolveReady;
let done = false;
const listeners = new Set();

export const introGate = {
  ready: new Promise((r) => {
    resolveReady = r;
  }),
  progress: 0,
  /** true when the page the visitor landed on has registered something to wait for */
  waiting: false,
};

export function expectIntro() {
  introGate.waiting = true;
}

export function reportIntroProgress(p) {
  if (done) return;
  introGate.progress = Math.max(introGate.progress, Math.min(1, p));
  listeners.forEach((fn) => fn(introGate.progress));
}

export function introReady() {
  if (done) return;
  reportIntroProgress(1);
  done = true;
  resolveReady();
}

export function onIntroProgress(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
