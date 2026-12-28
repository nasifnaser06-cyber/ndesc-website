/**
 * Slow, smooth glide to a point of the merch scroll show (Mahmud, 27-28 Dec 2026: "Keep scrolling ↓"
 * links). `screens` is how far into the show to land, counted the way MerchShow counts it: one
 * screen = the pinned stage height (100svh), measured from the top of #story. The glide eases in
 * and out over about 2.2s for a two-screen trip (1.4s to 2.8s), so the animation can be watched on
 * the way. Wheel, touch, a key or a mouse press stops it where it is.
 * Returns false (and does nothing) when motion is off, so a link can fall back to its href.
 */
const cubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // cubic in-out, peak 3x the average speed
const sine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t); // sine in-out, peak about 1.6x: an even, calm middle

/**
 * slow: the links inside the show (Mahmud, 28 Dec 2026: "too fast.. make it delay and smooth so
 * that the motion is seen", then "too slow now.. increase it a little"). About 2.7s per screen of
 * travel, square-root scaled, 2.2s to 3.4s (was 3.4s, 2.8 to 4.2s), on a sine curve so the middle
 * never rushes. The opening link keeps its approved 1.4 to 2.8s glide.
 */
export function glideIntoShow(screens: number, slow = false): boolean {
  const show = document.getElementById("story");
  if (!show) return false;
  return glide(() => show.getBoundingClientRect().top + window.scrollY + screens * stageScreen(), slow);
}

/** Glide so that an element's top sits just below the top of the screen (the fit box's link to the size chart). */
export function glideToElement(id: string, slow = false): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  return glide(() => el.getBoundingClientRect().top + window.scrollY - 16, slow);
}

const stageScreen = () => document.querySelector<HTMLElement>(".mshow-stage")?.clientHeight || window.innerHeight;

function glide(target: () => number, slow: boolean): boolean {
  if (!document.documentElement.classList.contains("motion")) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const from = window.scrollY;
  const screen = stageScreen();
  const to = Math.min(target(), document.documentElement.scrollHeight - window.innerHeight);
  const dist = to - from;
  const dur = slow
    ? Math.min(3400, Math.max(2200, 2700 * Math.sqrt(Math.abs(dist) / screen)))
    : Math.min(2800, Math.max(1400, 2200 * Math.sqrt(Math.abs(dist) / (1.9 * screen))));
  const ease = slow ? sine : cubic;
  const html = document.documentElement;
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  let raf = 0;
  const t0 = performance.now();
  const evs = ["wheel", "touchstart", "keydown", "mousedown"];
  const stop = () => {
    cancelAnimationFrame(raf);
    html.style.scrollBehavior = prev;
    for (const ev of evs) window.removeEventListener(ev, stop);
  };
  for (const ev of evs) window.addEventListener(ev, stop, { passive: true });
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / dur);
    window.scrollTo(0, from + dist * ease(p));
    if (p < 1) raf = requestAnimationFrame(step);
    else { stop(); history.replaceState(null, "", "#story"); }
  };
  raf = requestAnimationFrame(step);
  return true;
}
