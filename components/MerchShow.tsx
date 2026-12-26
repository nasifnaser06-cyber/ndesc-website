"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { merch, merchCallouts } from "@/content/merch";

/**
 * The merch page's scroll show (preview, 27 Dec 2026, Mahmud's storyboard). One pinned stage and
 * one hoodie the whole way through, all tied to the scroll position so scrolling up plays it
 * backwards, on phones and computers alike:
 *   1. The opening drifts away; the hoodie (back) rises from the bottom edge, tilted, turns
 *      upright and lands beside "Wear the night the club was born" (after @edgedotdesign's
 *      parallax reference). Star layers behind move at different speeds.
 *   2. The hoodie grows and the camera moves to the star map; a box points at it.
 *   3. Zoom out, the hoodie turns round to the front (a scroll-scrubbed image sequence), zoom
 *      to the emblem over the heart; box.
 *   4. Zoom to the fleece; box about 360+ GSM.
 *   5. Zoom out to the whole hoodie; box points at the dropped shoulder.
 *   6. The hoodie shrinks away and the page carries on (size chart and the rest).
 * Times below are in screens of scrolling. Without JavaScript, or with reduced motion, the
 * section is a still picture with the four details as cards (see globals.css).
 */
const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const RATIO = 1212 / 1000; // the hoodie box has the front picture's shape
const TOTAL = 6.8; // screens of scrolling while the stage is pinned (section height = TOTAL + 1 screens)

/**
 * The turn from back to front is a 36-frame image sequence drawn on a canvas, one frame per
 * scroll position, like Apple's product pages (Mahmud, 27 Dec 2026). The frames come from a Gemini
 * turntable video that starts on the real back picture: back to side from one part of the clip,
 * side to front from a later part (mirrored, because the model wobbled in between), cut out and
 * lined up by image registration on the real back. The real back and front pictures sit at the two
 * ends and swap in instantly (no see-through blends).
 */
const SEQ = 36;
const seqSrc = (i: number) => `${bp}/merch/turn/t-${String(i).padStart(2, "0")}.webp`;

type Key = { t: number; a: [number, number]; to: [number, number]; s: number; rz: number; flip: number; o?: number };

/** Camera keyframes: put spot `a` of the hoodie box at `to` (fractions of the stage), scaled `s`. */
function keys(phone: boolean): Key[] {
  const land: [number, number] = phone ? [0.5, 0.36] : [0.7, 0.52];
  const look: [number, number] = phone ? [0.5, 0.33] : [0.66, 0.5];
  const C: [number, number] = [0.5, 0.5];
  const [map, emblem, fleece, fit] = merchCallouts;
  return [
    { t: 0, a: C, to: [land[0], land[1] + (phone ? 0.62 : 0.7)], s: phone ? 0.86 : 0.8, rz: phone ? -16 : -24, flip: 0 },
    { t: 0.96, a: C, to: land, s: 1, rz: 0, flip: 0 },
    { t: 1.28, a: C, to: land, s: 1, rz: 0, flip: 0 },
    { t: 1.92, a: map.anchor, to: look, s: phone ? 1.7 : 1.9, rz: 0, flip: 0 },
    { t: 2.4, a: map.anchor, to: look, s: phone ? 1.7 : 1.9, rz: 0, flip: 0 },
    { t: 2.8, a: C, to: look, s: 1, rz: 0, flip: 0 },
    { t: 3.2, a: C, to: look, s: 1, rz: 0, flip: 1 }, // the turn: 36 frames over 0.4 screens
    { t: 3.68, a: emblem.anchor, to: look, s: phone ? 2.6 : 2.7, rz: 0, flip: 1 },
    { t: 4.16, a: emblem.anchor, to: look, s: phone ? 2.6 : 2.7, rz: 0, flip: 1 },
    { t: 4.64, a: fleece.anchor, to: look, s: phone ? 2.0 : 2.2, rz: 0, flip: 1 },
    { t: 5.12, a: fleece.anchor, to: look, s: phone ? 2.0 : 2.2, rz: 0, flip: 1 },
    { t: 5.6, a: C, to: look, s: 1.05, rz: 0, flip: 1 },
    { t: 6.08, a: C, to: look, s: 1.05, rz: 0, flip: 1 },
    { t: 6.8, a: C, to: [0.5, phone ? 0.3 : 0.4], s: 0.45, rz: 0, flip: 1, o: 0 },
  ];
}

/** When each box is shown: fade in from t0 to t1, out from t2 to t3 (screens). Fit is matched last. */
const WINDOWS: Record<string, [number, number, number, number]> = {
  copy: [0.72, 0.96, 1.28, 1.52],
  map: [1.84, 2.08, 2.4, 2.64],
  emblem: [3.6, 3.84, 4.16, 4.4],
  fleece: [4.56, 4.8, 5.12, 5.36],
  fit: [5.6, 5.84, 6.08, 6.32],
};

// Sine in-out: every move starts and ends softly with an even middle (cubic peaked at 3x the average speed).
const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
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
  const seqCanvas = useRef<HTMLCanvasElement>(null);
  const boxes = useRef<(HTMLLIElement | null)[]>([]);
  const lines = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const el = root.current, st = stage.current, cm = cam.current, fl = flip.current, cp = copy.current;
    if (!el || !st || !cm || !fl || !cp) return;
    const hero = document.querySelector<HTMLElement>(".mhero");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motionOn = () => document.documentElement.classList.contains("motion") && !reduce.matches;
    let raf = 0;
    // The turn frames load in the background once the show is running, and are decoded once into
    // bitmaps so each scroll step is a plain copy (drawing from an <img> can decode it again).
    const frames: (ImageBitmap | HTMLImageElement | null)[] = Array(SEQ).fill(null);
    let loading = false;
    const loadFrames = () => {
      if (loading) return;
      loading = true;
      for (let i = 0; i < SEQ; i++) {
        const img = new Image();
        img.decoding = "async";
        img.src = seqSrc(i);
        img
          .decode()
          .then(() => (typeof createImageBitmap === "function" ? createImageBitmap(img).catch(() => img) : img))
          .then((bmp) => { frames[i] = bmp; onScroll(); }, () => {});
      }
    };
    let drawn = -1, cw = 0, chh = 0;
    const drawFrame = (cv: HTMLCanvasElement, f: number, W: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(W * dpr), h = Math.round(W * RATIO * dpr);
      if (w !== cw || h !== chh) { cv.width = cw = w; cv.height = chh = h; drawn = -1; }
      // Use the nearest frame that has loaded.
      const r = Math.round(f);
      let n = -1;
      for (let d = 0; d < SEQ && n < 0; d++) n = frames[r + d] ? r + d : frames[r - d] ? r - d : -1;
      if (n < 0) return false;
      const img = frames[n];
      if (!img || n === drawn) return !!img;
      const ctx = cv.getContext("2d", { alpha: true });
      if (!ctx) return false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      drawn = n;
      return true;
    };

    // Layout is measured once (and again on resize or when the page above changes size), never
    // inside the scroll frame: reading sizes after writing styles forces extra layout work.
    const layers = Array.from(st.querySelectorAll<HTMLElement>(".mrise-layer"));
    const depth = layers.map((l) => (l.classList.contains("mrise-near") ? 24 : l.classList.contains("mrise-mid") ? 12 : 4));
    const marks = merchCallouts.map((_, n) => {
      const g = lines.current[n];
      return {
        lines: g ? Array.from(g.querySelectorAll("line")) : [],
        rings: g ? Array.from(g.querySelectorAll(".ring")) : [],
        dots: g ? Array.from(g.querySelectorAll(".dot")) : [],
      };
    });
    const geo = { top: 0, vh: 1, SW: 1, SH: 1, W: 1, phone: false, box: [] as { x: number; y: number; w: number; h: number }[] };
    const measure = () => {
      geo.vh = window.innerHeight;
      geo.top = el.getBoundingClientRect().top + window.scrollY;
      geo.SW = st.clientWidth; geo.SH = st.clientHeight; geo.W = cm.offsetWidth;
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
      if (hero) {
        const h = clamp(window.scrollY / (vh * 0.7));
        hero.style.transform = `translate3d(0, ${(-h * 110).toFixed(1)}px, 0) scale(${(1 - h * 0.06).toFixed(4)})`;
        hero.style.opacity = (1 - h * 0.95).toFixed(3);
      }

      const k = keys(phone);
      const at = (q: Key) => ({ dx: q.to[0] * SW - q.a[0] * W * q.s, dy: q.to[1] * SH - q.a[1] * H * q.s, s: q.s, rz: q.rz, flip: q.flip, o: q.o ?? 1 });
      let i = 0;
      while (i < k.length - 2 && t > k[i + 1].t) i++;
      const A = at(k[i]), B = at(k[i + 1]);
      const f = ease(clamp((t - k[i].t) / (k[i + 1].t - k[i].t)));
      const mix = (x: number, y: number) => x + (y - x) * f;
      const dx = mix(A.dx, B.dx), dy = mix(A.dy, B.dy), s = mix(A.s, B.s);
      cm.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      cm.style.opacity = mix(A.o, B.o).toFixed(3);
      fl.style.transform = `rotateZ(${mix(A.rz, B.rz).toFixed(2)}deg)`;
      const p = mix(A.flip, B.flip); // 0 = back facing us, 1 = front facing us
      const bf = backFace.current, ff = frontFace.current, cv = seqCanvas.current;
      if (bf && ff && cv) {
        const fr = p * (SEQ - 1);
        const ok = p > 0 && p < 1 && drawFrame(cv, fr, W);
        if (ok) {
          // Instant swaps at the two ends: a blend that the reader could stop on showed two hoodies at once.
          bf.style.opacity = fr < 0.5 ? "1" : "0";
          ff.style.opacity = fr >= SEQ - 1.5 ? "1" : "0";
          cv.style.opacity = "1";
        } else {
          // Not turning, or the frames haven't loaded yet: show the real picture for this side.
          bf.style.opacity = p < 0.5 ? "1" : "0";
          ff.style.opacity = p < 0.5 ? "0" : "1";
          cv.style.opacity = "0";
        }
      }

      const oc = ramp(t, WINDOWS.copy);
      cp.style.opacity = oc.toFixed(3);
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
        const ex = ax - ((ax - bx) / len) * (r || 6), ey = ay - ((ay - by) / len) * (r || 6);
        // Each mark is drawn twice, a dark outline under a white line, so it shows on the beige
        // fabric and on the night sky alike.
        const d = clamp((o - 0.2) / 0.8);
        mk.lines.forEach((line) => {
          line.setAttribute("x1", bx.toFixed(1)); line.setAttribute("y1", by.toFixed(1));
          line.setAttribute("x2", (bx + (ex - bx) * d).toFixed(1)); line.setAttribute("y2", (by + (ey - by) * d).toFixed(1));
        });
        mk.rings.forEach((ring) => {
          ring.setAttribute("cx", ax.toFixed(1)); ring.setAttribute("cy", ay.toFixed(1)); ring.setAttribute("r", Math.max(0, r * d).toFixed(1));
        });
        mk.dots.forEach((dot, j) => {
          dot.setAttribute("cx", ax.toFixed(1)); dot.setAttribute("cy", ay.toFixed(1)); dot.setAttribute("r", ((j === 0 ? 8 : 5) * d).toFixed(1));
        });
      });
    };

    const tick = (now: number) => {
      raf = 0;
      if (!motionOn()) {
        el.removeAttribute("data-ready");
        if (hero) { hero.style.transform = ""; hero.style.opacity = ""; }
        layers.forEach((l) => (l.style.transform = ""));
        [backFace.current, frontFace.current, seqCanvas.current].forEach((e) => e && (e.style.opacity = ""));
        shown = -1;
        return;
      }
      if (!el.hasAttribute("data-ready")) { el.setAttribute("data-ready", ""); measure(); }
      loadFrames();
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
    const onResize = () => { measure(); shown = -1; onScroll(); };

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
          <p className="mshow-lead">The star map on the back is the sky above Notre Dame College on {merch.date}. Keep scrolling to see every detail.</p>
        </div>
        <div ref={cam} className="mshow-cam" aria-hidden="true">
          <div ref={flip} className="mshow-flip">
            <i className="mshow-shadow" />
            <div className="mshow-face mshow-back" ref={backFace}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${bp}/merch/hoodie-back-980.webp`} srcSet={`${bp}/merch/hoodie-back-500.webp 500w, ${bp}/merch/hoodie-back-980.webp 980w`} sizes="(min-width: 900px) 70vw, 100vw" alt="" width={980} height={883} decoding="async" />
            </div>
            <canvas className="mshow-seq" ref={seqCanvas} />
            <div className="mshow-face mshow-front" ref={frontFace}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${bp}/merch/hoodie-front-1000.webp`} srcSet={`${bp}/merch/hoodie-front-520.webp 520w, ${bp}/merch/hoodie-front-1000.webp 1000w`} sizes="(min-width: 900px) 70vw, 100vw" alt="" width={1000} height={1212} decoding="async" />
            </div>
          </div>
        </div>
        <svg className="mshow-lines" aria-hidden="true">
          {merchCallouts.map((c, n) => (
            <g key={c.key} ref={(g) => { lines.current[n] = g; }}>
              <line className="under" />
              <line className="top" />
              {c.ring > 0 && <circle className="ring under" r="0" />}
              {c.ring > 0 && <circle className="ring top" r="0" />}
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
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
