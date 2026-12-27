"use client";

/**
 * "See the hoodie" in the merch opening (Mahmud, 27 Dec 2026). A tap glides the page down to the
 * first picture of the scroll show: the back of the hoodie, landed, with "The back print" text
 * beside it. The glide is slow enough (about 2.2s, eased in and out) for the visitor to watch the
 * hoodie rise on the way. Touching, scrolling or pressing a key during the glide stops it there.
 * From the landing the visitor keeps scrolling through the rest.
 * Without JavaScript, or with reduced motion (the show is then a plain list), it is an ordinary
 * link to the top of the story.
 */
const LANDED = 0.75; // screens into the show: the hoodie has landed and its first text is fully shown (MerchShow K = 0.75)
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // cubic in-out

export default function MerchCue() {
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const show = document.getElementById("story");
    if (!show || !document.documentElement.classList.contains("motion")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const from = window.scrollY;
    // one screen = the pinned stage height (100svh), as MerchShow counts it
    const screen = document.querySelector<HTMLElement>(".mshow-stage")?.clientHeight || window.innerHeight;
    const to = show.getBoundingClientRect().top + from + LANDED * screen;
    const dist = to - from;
    // about 2.2s for the usual distance, never shorter than 1.4s or longer than 2.8s
    const dur = Math.min(2800, Math.max(1400, 2200 * Math.sqrt(Math.abs(dist) / (1.9 * screen))));
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    let raf = 0;
    const t0 = performance.now();
    const stop = () => {
      cancelAnimationFrame(raf);
      html.style.scrollBehavior = prev;
      for (const ev of ["wheel", "touchstart", "keydown", "mousedown"]) window.removeEventListener(ev, stop);
    };
    for (const ev of ["wheel", "touchstart", "keydown", "mousedown"]) window.addEventListener(ev, stop, { passive: true });
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, from + dist * ease(p));
      if (p < 1) raf = requestAnimationFrame(step);
      else { stop(); history.replaceState(null, "", "#story"); }
    };
    raf = requestAnimationFrame(step);
  };

  return (
    <a className="mhero-cue" href="#story" onClick={go}>
      See the hoodie
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    </a>
  );
}
