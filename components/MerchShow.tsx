"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { merch, merchCallouts } from "@/content/merch";
import { glideIntoShow, glideToElement } from "@/lib/merchGlide";

/**
 * The merch page's scroll show (preview, 27 Dec 2026, Mahmud's storyboard). One pinned stage and
 * one hoodie the whole way through, all tied to the scroll position so scrolling up plays it
 * backwards, on phones and computers alike:
 *   1. The opening drifts away; the hoodie (back) rises from the bottom edge, tilted, turns
 *      upright and lands beside "Wear the night the club was born" (after @edgedotdesign's
 *      parallax reference). Star layers behind move at different speeds.
 *   2. The hoodie grows and the camera moves to the star map; a box points at it.
 *   3. Zoom out; the back lifts away and fades, then the front rises in from the bottom edge,
 *      tilted, and settles upright, the same way the hoodie first arrived (Mahmud, 27 Dec 2026:
 *      no turn). Zoom to the emblem over the heart; box.
 *   4. Zoom to the fleece; box about 360+ GSM.
 *   5. Zoom out to the whole hoodie; box points at the dropped shoulder.
 *   6. The hoodie shrinks away and the page carries on (size chart and the rest).
 * Times below are in screens of scrolling. Without JavaScript, or with reduced motion, the
 * section is a still picture with the four details as cards (see globals.css).
 */
const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const RATIO = 1212 / 1000; // the hoodie box has the front picture's shape
/**
 * Timeline length (Mahmud, 27 Dec 2026: "the scroll is too long, it feels laggy"). Every time in
 * this file is written at the original pace and multiplied by K, so the whole show takes 25% less
 * scrolling. Keep the section height in globals.css at (TOTAL + 1) screens.
 */
const K = 0.75;
const TOTAL = 7.4 * K; // screens of scrolling while the stage is pinned (section height = TOTAL + 1 screens)
/**
 * The hoodie is laid out at its largest zoom and scaled down, never up (Mahmud, 27 Dec 2026: it
 * looked soft when zoomed). A layer promoted for transforms is drawn once at its laid-out size, so
 * scaling it up stretched those pixels; scaling down from the largest size keeps the fabric sharp.
 */
const ZMAX = 2.8;
/** The widest hoodie picture, in pixels. Laying the stage out bigger than this on a dense phone
 *  screen only costs memory and drawing time without adding detail, so the zoom size is capped. */
const IMG_W = 2000;

/**
 * Back to front (Mahmud, 27 Dec 2026, replacing the turntable): the back face drifts up,
 * shrinks and fades (ease-in, so it leaves quickly), and once it is nearly gone the front face
 * rises from below the stage, tilted, and lands upright with a strong ease-out, like the first
 * arrival. Times in screens; the camera holds still at the whole-hoodie pose meanwhile.
 */
// Slowed down (Mahmud, 27 Dec 2026: the back-to-front change felt too fast): the back takes 0.35
// screens to leave and the front 0.7 to arrive (were 0.2 and 0.5), starting just before the back
// is gone. Everything after is 0.3 later.
const OUT: [number, number] = [2.8 * K, 3.15 * K];
const IN: [number, number] = [3.1 * K, 3.8 * K];

type Key = { t: number; a: [number, number]; to: [number, number]; s: number; rz: number; o?: number };

/** Camera keyframes: put spot `a` of the hoodie box at `to` (fractions of the stage), scaled `s`. */
function keys(phone: boolean): Key[] {
  const land: [number, number] = phone ? [0.5, 0.36] : [0.7, 0.52];
  const look: [number, number] = phone ? [0.5, 0.33] : [0.66, 0.5];
  const C: [number, number] = [0.5, 0.5];
  const [map, emblem, fleece, fit] = merchCallouts;
  return [
    // Starts just below its landing spot, so the hood already shows when the stage pins (Mahmud,
    // 27 Dec 2026: too much empty sky before the hoodie), and lands sooner.
    { t: 0, a: C, to: [land[0], land[1] + (phone ? 0.42 : 0.5)], s: phone ? 0.86 : 0.8, rz: phone ? -16 : -24 },
    { t: 0.8 * K, a: C, to: land, s: 1, rz: 0 },
    { t: 1.28 * K, a: C, to: land, s: 1, rz: 0 },
    { t: 1.92 * K, a: map.anchor, to: look, s: phone ? 1.7 : 1.9, rz: 0 },
    { t: 2.4 * K, a: map.anchor, to: look, s: phone ? 1.7 : 1.9, rz: 0 },
    { t: 2.8 * K, a: C, to: look, s: 1, rz: 0 },
    { t: IN[1], a: C, to: look, s: 1, rz: 0 }, // back out, front in (OUT and IN above)
    { t: 4.28 * K, a: emblem.anchor, to: look, s: phone ? 2.6 : 2.7, rz: 0 },
    { t: 4.76 * K, a: emblem.anchor, to: look, s: phone ? 2.6 : 2.7, rz: 0 },
    { t: 5.24 * K, a: fleece.anchor, to: look, s: phone ? 2.0 : 2.2, rz: 0 },
    { t: 5.72 * K, a: fleece.anchor, to: look, s: phone ? 2.0 : 2.2, rz: 0 },
    { t: 6.2 * K, a: C, to: look, s: 1.05, rz: 0 },
    { t: 6.68 * K, a: C, to: look, s: 1.05, rz: 0 },
    { t: 7.4 * K, a: C, to: [0.5, phone ? 0.3 : 0.4], s: 0.45, rz: 0, o: 0 },
  ];
}

/**
 * "Keep scrolling ↓" in each step (Mahmud, 28 Dec 2026): where its tap glides to, in screens. Each
 * stop is the middle of the next box's fully shown stretch (WINDOWS b..c). The fit box (the fully
 * zoomed-out hoodie) links on to the size chart below the show (Mahmud, 28 Dec 2026).
 */
const NEXT: Record<string, number> = {
  copy: 2.24 * K, // star map close-up
  map: 4.6 * K, // club emblem (the back-to-front change plays on the way)
  emblem: 5.56 * K, // fleece close-up
  fleece: 6.56 * K, // fit: the whole hoodie, zoomed out
};

/** When each box is shown: fade in from t0 to t1, out from t2 to t3 (screens). Fit is matched last. */
const WINDOWS: Record<string, [number, number, number, number]> = {
  copy: [0.58 * K, 0.8 * K, 1.28 * K, 1.52 * K],
  map: [1.84 * K, 2.08 * K, 2.4 * K, 2.64 * K],
  emblem: [4.2 * K, 4.44 * K, 4.76 * K, 5.0 * K],
  fleece: [5.16 * K, 5.4 * K, 5.72 * K, 5.96 * K],
  fit: [6.2 * K, 6.44 * K, 6.68 * K, 6.92 * K],
};

// Sine in-out: every move starts and ends softly with an even middle (cubic peaked at 3x the average speed).
const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
const easeIn = (t: number) => t * t * t; // the back leaving: slow start, quick exit
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4); // the front landing: fast in, long soft settle
const ramp = (t: number, [a, b, c, d]: [number, number, number, number]) =>
  t <= a || t >= d ? 0 : t < b ? ease((t - a) / (b - a)) : t <= c ? 1 : 1 - ease((t - c) / (d - c));

export default function MerchShow({ layers }: { layers: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cam = useRef<HTMLDivElement>(null);
  const flip = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const backFace = useRef<HTMLDivElement>(null);
  const frontFace = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLElement>(null);
  const boxes = useRef<(HTMLLIElement | null)[]>([]);
  const lines = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const el = root.current, st = stage.current, cm = cam.current, fl = flip.current, cp = copy.current;
    if (!el || !st || !cm || !fl || !cp) return;
    const hero = document.querySelector<HTMLElement>(".mhero");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionOn = () => document.documentElement.classList.contains("motion") && !reduce.matches;
    let raf = 0;
    // Layout is measured once (and again on resize or when the page above changes size), never
    // inside the scroll frame: reading sizes after writing styles forces extra layout work.
    const layers = Array.from(st.querySelectorAll<HTMLElement>(".mrise-layer"));
    const depth = layers.map((l) => (l.classList.contains("mrise-near") ? 24 : l.classList.contains("mrise-mid") ? 12 : 4));
    const marks = merchCallouts.map((_, n) => {
      const g = lines.current[n];
      return {
        lines: g ? Array.from(g.querySelectorAll("line")) : [],
        dots: g ? Array.from(g.querySelectorAll(".dot")) : [],
      };
    });
    const geo = { top: 0, vh: 1, SW: 1, SH: 1, W: 1, Z: ZMAX, phone: false, box: [] as { x: number; y: number; w: number; h: number }[] };
    const measure = () => {
      // Zoom size: no bigger than the picture itself on this screen (ZMAX at most, 1.6 at least).
      // Set once here, never per frame, so it costs one layout.
      const base = cm.offsetWidth / geo.Z;
      const z = Math.round(clamp(IMG_W / (base * (window.devicePixelRatio || 1)), 1.6, ZMAX) * 100) / 100;
      if (z !== geo.Z) { geo.Z = z; el.style.setProperty("--zmax", String(z)); }
      // One screen of scrolling = the stage's height (100svh). window.innerHeight changes when a
      // phone's address bar slides away, which made the show jump; the stage height does not.
      geo.vh = st.clientHeight || window.innerHeight;
      geo.top = el.getBoundingClientRect().top + window.scrollY;
      geo.SW = st.clientWidth; geo.SH = st.clientHeight; geo.W = cm.offsetWidth / geo.Z;
      geo.phone = window.innerWidth <= 900;
      geo.box = boxes.current.map((bx) => (bx ? { x: bx.offsetLeft, y: bx.offsetTop, w: bx.offsetWidth, h: bx.offsetHeight } : { x: 0, y: 0, w: 0, h: 0 }));
    };

    // A short catch-up between the scroll position and what is drawn, so mouse-wheel steps glide
    // instead of jumping (rion-motion-web 15.10, "a small scrub smooths scroll-linked work").
    const TAU = 0.09; // seconds
    let shown = -1, last = 0;

    const render = (t: number) => {
      const { vh, SW, SH, W, phone } = geo;
      const H = W * RATIO;
      for (let n = 0; n < layers.length; n++) layers[n].style.transform = `translate3d(0, ${(-(t / TOTAL) * depth[n]).toFixed(3)}%, 0)`;
      const h = clamp(window.scrollY / (vh * 0.7));
      if (hero) {
        hero.style.transform = `translate3d(0, ${(-h * 110).toFixed(1)}px, 0) scale(${(1 - h * 0.06).toFixed(4)})`;
        hero.style.opacity = (1 - h * 0.95).toFixed(3);
        // The show now starts under the opening (see .mshow margin-top); once the opening has faded
        // it must not catch taps meant for the show.
        hero.style.pointerEvents = h > 0.9 ? "none" : "";
      }
      // The constellations behind the hoodie fade in as the opening fades out, so they never sit
      // behind the opening's text.
      for (let n = 0; n < layers.length; n++) layers[n].style.opacity = (h * (n === layers.length - 1 ? 0.9 : 1)).toFixed(3);

      const k = keys(phone);
      const at = (q: Key) => ({ dx: q.to[0] * SW - q.a[0] * W * q.s, dy: q.to[1] * SH - q.a[1] * H * q.s, s: q.s, rz: q.rz, o: q.o ?? 1 });
      let i = 0;
      while (i < k.length - 2 && t > k[i + 1].t) i++;
      const A = at(k[i]), B = at(k[i + 1]);
      const f = ease(clamp((t - k[i].t) / (k[i + 1].t - k[i].t)));
      const mix = (x: number, y: number) => x + (y - x) * f;
      const dx = mix(A.dx, B.dx), dy = mix(A.dy, B.dy), s = mix(A.s, B.s);
      cm.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${(s / geo.Z).toFixed(5)})`;
      cm.style.opacity = mix(A.o, B.o).toFixed(3);
      fl.style.transform = `rotateZ(${mix(A.rz, B.rz).toFixed(2)}deg)`;
      const bf = backFace.current, ff = frontFace.current, sh = shadow.current;
      if (bf && ff && sh) {
        // Back: drifts up 14% of its height, shrinks a little, softens and fades out (a small blur
        // makes the fade read as the hoodie leaving rather than dimming).
        const po = clamp((t - OUT[0]) / (OUT[1] - OUT[0]));
        const qo = easeIn(po);
        bf.style.opacity = (1 - qo).toFixed(3);
        bf.style.transform = qo > 0 ? `translate3d(0, ${(-qo * 14).toFixed(2)}%, 0) scale(${(1 - qo * 0.08).toFixed(4)})` : "";
        // Phones skip the blur: a blur filter on this large layer is redrawn every frame and stutters.
        bf.style.filter = !phone && qo > 0.01 && qo < 1 ? `blur(${(qo * 6).toFixed(2)}px)` : "";
        // Front: from below the stage, tilted and a little smaller, to its resting pose.
        const ri = clamp((t - IN[0]) / (IN[1] - IN[0]));
        const qi = easeOut(ri);
        const rise = (phone ? 0.62 : 0.7) * SH * geo.Z, tilt = phone ? -16 : -24, s0 = phone ? 0.86 : 0.8;
        ff.style.opacity = ri > 0 ? "1" : "0";
        ff.style.transform = ri > 0 && ri < 1
          ? `translate3d(0, ${((1 - qi) * rise).toFixed(1)}px, 0) rotate(${((1 - qi) * tilt).toFixed(2)}deg) scale(${(s0 + (1 - s0) * qi).toFixed(4)})`
          : "";
        // The soft shadow belongs to whichever side is showing. On the way out it goes first, so the
        // fading back never shows a dark patch through it.
        sh.style.opacity = (ri > 0 ? qi : 1 - clamp(po / 0.4)).toFixed(3);
        sh.style.transform = ri > 0 ? ff.style.transform : bf.style.transform;
      }

      const oc = ramp(t, WINDOWS.copy);
      cp.style.opacity = oc.toFixed(3);
      cp.style.visibility = oc > 0.01 ? "visible" : "hidden"; // an invisible "Keep scrolling" must not take taps
      cp.style.transform = `translate3d(0, ${((1 - oc) * 24).toFixed(1)}px, 0)`;

      merchCallouts.forEach((c, n) => {
        const box = boxes.current[n], g = lines.current[n], bxg = geo.box[n], mk = marks[n];
        if (!box || !g || !bxg) return;
        const o = ramp(t, WINDOWS[c.key]);
        box.style.opacity = o.toFixed(3);
        box.style.transform = `translate3d(0, ${((1 - o) * 22).toFixed(1)}px, 0)`;
        box.style.visibility = o > 0.01 ? "visible" : "hidden";
        g.style.opacity = o.toFixed(3);
        if (o <= 0.01) return;
        // Where the spot is on screen right now, and where the line leaves the box.
        const ax = dx + c.anchor[0] * W * s, ay = dy + c.anchor[1] * H * s;
        const bx = phone ? bxg.x + bxg.w / 2 : bxg.x + bxg.w;
        const by = phone ? bxg.y : bxg.y + bxg.h / 2;
        const r = c.ring * W * s;
        const len = Math.hypot(ax - bx, ay - by) || 1;
        const ex = ax - ((ax - bx) / len) * r, ey = ay - ((ay - by) / len) * r;
        // Each mark is drawn twice, a dark outline under a white line, so it shows on the beige
        // fabric and on the night sky alike.
        const d = clamp((o - 0.2) / 0.8);
        mk.lines.forEach((line) => {
          line.setAttribute("x1", bx.toFixed(1)); line.setAttribute("y1", by.toFixed(1));
          line.setAttribute("x2", (bx + (ex - bx) * d).toFixed(1)); line.setAttribute("y2", (by + (ey - by) * d).toFixed(1));
        });
        mk.dots.forEach((dot, j) => {
          dot.setAttribute("cx", ex.toFixed(1)); dot.setAttribute("cy", ey.toFixed(1)); dot.setAttribute("r", ((j === 0 ? 8 : 5) * d).toFixed(1));
        });
      });
    };

    const tick = (now: number) => {
      raf = 0;
      if (!motionOn()) {
        el.removeAttribute("data-ready");
        if (hero) { hero.style.transform = ""; hero.style.opacity = ""; }
        layers.forEach((l) => (l.style.transform = ""));
        [backFace.current, frontFace.current, shadow.current].forEach((e) => { if (e) { e.style.opacity = ""; e.style.transform = ""; e.style.filter = ""; } });
        shown = -1;
        return;
      }
      if (!el.hasAttribute("data-ready")) { el.setAttribute("data-ready", ""); measure(); }
      const target = clamp((window.scrollY - geo.top) / geo.vh, 0, TOTAL);
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60; // starting from rest: one frame, not a jump
      last = now;
      shown = shown < 0 ? target : shown + (target - shown) * (1 - Math.exp(-dt / TAU));
      if (Math.abs(target - shown) < 0.0004) shown = target;
      render(shown);
      if (shown !== target) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    // Re-measure on resize but keep the drawn position, so the catch-up glides to the new spot
    // instead of snapping (an address bar sliding away used to cause a visible jump).
    const onResize = () => { measure(); onScroll(); };

    // Decode the hoodie pictures ahead of time, while the opening is on screen, so the first frames
    // of the rise are not held up decoding a 2000px image.
    const imgs = Array.from(st.querySelectorAll<HTMLImageElement>(".mshow-face img"));
    const warm = () => imgs.forEach((im) => { if (im.decode) im.decode().catch(() => {}); });
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (idle) idle(warm, { timeout: 1500 }); else setTimeout(warm, 300);

    measure();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    reduce.addEventListener("change", onScroll);
    const mo = new MutationObserver(onScroll); // the site adds or drops the `motion` class
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const ro = new ResizeObserver(onResize); // the opening or fonts changing the page height
    ro.observe(document.body);
    document.fonts?.ready.then(onResize, () => {});
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      reduce.removeEventListener("change", onScroll);
      mo.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={root} className="mshow" id="story" role="region" aria-labelledby="h-rise">
      <div ref={stage} className="mshow-stage">
        {layers}
        <div ref={copy} className="mshow-copy">
          <p className="merch-kicker">The back print</p>
          <h2 id="h-rise" className="merch-h2 mshow-title">Wear the night the club was born</h2>
          <p className="mshow-lead">The star map on the back is the sky above Notre Dame College on {merch.date}.</p>
          <Cue to={NEXT.copy} />
        </div>
        <div ref={cam} className="mshow-cam" aria-hidden="true">
          <div ref={flip} className="mshow-flip">
            <i className="mshow-shadow" ref={shadow} />
            <div className="mshow-face mshow-back" ref={backFace}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${bp}/merch/hoodie-back-980.webp`} srcSet={`${bp}/merch/hoodie-back-500.webp 500w, ${bp}/merch/hoodie-back-980.webp 980w, ${bp}/merch/hoodie-back-1960.webp 1960w`} sizes="(min-width: 901px) min(100.8rem, 112vw), min(218vw, 112svh)" alt="" width={980} height={883} decoding="async" fetchPriority="low" />
            </div>
            <div className="mshow-face mshow-front" ref={frontFace}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${bp}/merch/hoodie-front-1000.webp`} srcSet={`${bp}/merch/hoodie-front-520.webp 520w, ${bp}/merch/hoodie-front-1000.webp 1000w, ${bp}/merch/hoodie-front-2000.webp 2000w`} sizes="(min-width: 901px) min(100.8rem, 112vw), min(218vw, 112svh)" alt="" width={1000} height={1212} decoding="async" fetchPriority="low" />
            </div>
          </div>
        </div>
        <svg className="mshow-lines" aria-hidden="true">
          {merchCallouts.map((c, n) => (
            <g key={c.key} ref={(g) => { lines.current[n] = g; }}>
              <line className="under" />
              <line className="top" />
              {/* A straight line with a small dot where it lands, on every detail (Mahmud, 27 Dec
                  2026). Map and emblem lines stop at the edge of the print, not over it. */}
              <circle className="dot under" r="0" />
              <circle className="dot top" r="0" />
            </g>
          ))}
        </svg>
        <ol className="mshow-callouts" aria-label="Hoodie details">
          {merchCallouts.map((c, n) => (
            <li key={c.key} className="mshow-box" ref={(li) => { boxes.current[n] = li; }}>
              <p className="merch-kicker">{c.kicker}</p>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              {c.note && <p className="mshow-note">{c.note}</p>}
              {NEXT[c.key] !== undefined ? <Cue to={NEXT[c.key]} /> : <Cue to="sizes" />}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** "Keep scrolling ↓" inside the show: glides to the next step. Shown only while the show runs. */
function Cue({ to }: { to: number | string }) {
  const go = () => (typeof to === "number" ? glideIntoShow(to, true) : glideToElement(to, true));
  return (
    <button type="button" className="mshow-cue" onClick={go}>
      Keep scrolling <span className="mhero-cue-arrow" aria-hidden="true">↓</span>
    </button>
  );
}
