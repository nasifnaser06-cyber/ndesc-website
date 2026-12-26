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
const TOTAL = 8.4; // screens of scrolling while the stage is pinned

/**
 * The turn from back to front is a 36-frame image sequence drawn on a canvas, one frame per
 * scroll position, like Apple's product pages (Mahmud, 27 Dec 2026). The frames come from a Gemini
 * turntable video that starts on the real back picture: back to side from one part of the clip,
 * side to front from a later part (mirrored, because the model wobbled in between), cut out and
 * lined up. The real back and front pictures sit at the two ends; the front takes over in the last
 * frame step, so the emblem and hood land on the real ones.
 */
const SEQ = 36;
const seqSrc = (i: number) => `${bp}/merch/turn/t-${String(i).padStart(2, "0")}.webp`;
const smooth = (a: number, b: number, x: number) => {
  const v = clamp((x - a) / (b - a));
  return v * v * (3 - 2 * v);
};

type Key = { t: number; a: [number, number]; to: [number, number]; s: number; rz: number; flip: number; o?: number };

/** Camera keyframes: put spot `a` of the hoodie box at `to` (fractions of the stage), scaled `s`. */
function keys(phone: boolean): Key[] {
  const land: [number, number] = phone ? [0.5, 0.36] : [0.7, 0.52];
  const look: [number, number] = phone ? [0.5, 0.33] : [0.66, 0.5];
  const C: [number, number] = [0.5, 0.5];
  const [map, emblem, fleece, fit] = merchCallouts;
  return [
    { t: 0, a: C, to: [land[0], land[1] + (phone ? 0.62 : 0.7)], s: phone ? 0.86 : 0.8, rz: phone ? -16 : -24, flip: 0 },
    { t: 1.2, a: C, to: land, s: 1, rz: 0, flip: 0 },
    { t: 1.6, a: C, to: land, s: 1, rz: 0, flip: 0 },
    { t: 2.4, a: map.anchor, to: look, s: phone ? 1.7 : 1.9, rz: 0, flip: 0 },
    { t: 3.0, a: map.anchor, to: look, s: phone ? 1.7 : 1.9, rz: 0, flip: 0 },
    { t: 3.5, a: C, to: look, s: 1, rz: 0, flip: 0 },
    { t: 3.95, a: C, to: look, s: 1, rz: 0, flip: 1 }, // the turn: one frame per few pixels of scroll
    { t: 4.5, a: emblem.anchor, to: look, s: phone ? 2.6 : 2.7, rz: 0, flip: 1 },
    { t: 5.1, a: emblem.anchor, to: look, s: phone ? 2.6 : 2.7, rz: 0, flip: 1 },
    { t: 5.7, a: fleece.anchor, to: look, s: phone ? 2.0 : 2.2, rz: 0, flip: 1 },
    { t: 6.3, a: fleece.anchor, to: look, s: phone ? 2.0 : 2.2, rz: 0, flip: 1 },
    { t: 6.9, a: C, to: look, s: 1.05, rz: 0, flip: 1 },
    { t: 7.5, a: C, to: look, s: 1.05, rz: 0, flip: 1 },
    { t: 8.4, a: C, to: [0.5, phone ? 0.3 : 0.4], s: 0.45, rz: 0, flip: 1, o: 0 },
  ];
}

/** When each box is shown: fade in from t0 to t1, out from t2 to t3 (screens). Fit is matched last. */
const WINDOWS: Record<string, [number, number, number, number]> = {
  copy: [0.9, 1.2, 1.6, 1.9],
  map: [2.3, 2.6, 3.0, 3.3],
  emblem: [4.4, 4.7, 5.1, 5.4],
  fleece: [5.6, 5.9, 6.3, 6.6],
  fit: [6.9, 7.2, 7.5, 7.8],
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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
    // The turn frames load in the background once the show is running.
    const frames: (HTMLImageElement | null)[] = Array(SEQ).fill(null);
    let loading = false;
    const loadFrames = () => {
      if (loading) return;
      loading = true;
      for (let i = 0; i < SEQ; i++) {
        const img = new Image();
        img.decoding = "async";
        img.src = seqSrc(i);
        img.decode().then(() => { frames[i] = img; onScroll(); }, () => {});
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
      const ctx = cv.getContext("2d");
      if (!ctx) return false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      drawn = n;
      return true;
    };

    const update = () => {
      raf = 0;
      if (!motionOn()) {
        el.removeAttribute("data-ready");
        hero?.style.setProperty("--h", "0");
        [backFace.current, frontFace.current, seqCanvas.current].forEach((e) => e && (e.style.opacity = ""));
        return;
      }
      el.setAttribute("data-ready", "");
      loadFrames();
      const vh = window.innerHeight;
      const t = clamp(-el.getBoundingClientRect().top / vh, 0, TOTAL);
      el.style.setProperty("--p", (t / TOTAL).toFixed(4));
      if (hero) hero.style.setProperty("--h", clamp(window.scrollY / (vh * 0.7)).toFixed(4));

      const phone = window.innerWidth <= 900;
      const SW = st.clientWidth, SH = st.clientHeight, W = cm.offsetWidth, H = W * RATIO;
      const k = keys(phone);
      const at = (q: Key) => ({ dx: q.to[0] * SW - q.a[0] * W * q.s, dy: q.to[1] * SH - q.a[1] * H * q.s, s: q.s, rz: q.rz, flip: q.flip, o: q.o ?? 1 });
      let i = 0;
      while (i < k.length - 2 && t > k[i + 1].t) i++;
      const A = at(k[i]), B = at(k[i + 1]);
      const x = clamp((t - k[i].t) / (k[i + 1].t - k[i].t));
      // The turn runs at an even pace with soft ends, so the middle angles don't flash past.
      const f = k[i].flip !== k[i + 1].flip ? 0.5 - 0.5 * Math.cos(Math.PI * x) : ease(x);
      const mix = (x: number, y: number) => x + (y - x) * f;
      const dx = mix(A.dx, B.dx), dy = mix(A.dy, B.dy), s = mix(A.s, B.s);
      cm.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      cm.style.opacity = mix(A.o, B.o).toFixed(3);
      fl.style.transform = `rotateZ(${mix(A.rz, B.rz).toFixed(2)}deg)`;
      const p = mix(A.flip, B.flip); // 0 = back facing us, 1 = front facing us
      const bf = backFace.current, ff = frontFace.current, cv = seqCanvas.current;
      if (bf && ff && cv) {
        const f = p * (SEQ - 1);
        const ok = p > 0 && p < 1 && drawFrame(cv, f, W);
        if (ok) {
          bf.style.opacity = (1 - smooth(0, 1, f)).toFixed(3); // the first video frame takes over from the real back
          ff.style.opacity = smooth(SEQ - 1.5, SEQ - 1.1, f).toFixed(3); // the real front takes the last step (a slow blend left a grey ghost of its taller hood)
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
        const box = boxes.current[n], g = lines.current[n];
        if (!box || !g) return;
        const o = ramp(t, WINDOWS[c.key]);
        box.style.opacity = o.toFixed(3);
        box.style.transform = `translate3d(0, ${((1 - o) * 22).toFixed(1)}px, 0)`;
        box.style.visibility = o > 0.01 ? "visible" : "hidden";
        g.style.opacity = o.toFixed(3);
        if (o <= 0.01) return;
        // Where the spot is on screen right now, and where the line leaves the box.
        const ax = dx + c.anchor[0] * W * s, ay = dy + c.anchor[1] * H * s;
        const bx = phone ? box.offsetLeft + box.offsetWidth / 2 : box.offsetLeft + box.offsetWidth;
        const by = phone ? box.offsetTop : box.offsetTop + box.offsetHeight / 2;
        const r = c.ring * W * s;
        const len = Math.hypot(ax - bx, ay - by) || 1;
        const ex = ax - ((ax - bx) / len) * (r || 6), ey = ay - ((ay - by) / len) * (r || 6);
        // Each mark is drawn twice, a dark outline under a white line, so it shows on the beige
        // fabric and on the night sky alike.
        const drawn = clamp((o - 0.2) / 0.8);
        g.querySelectorAll("line").forEach((line) => {
          line.setAttribute("x1", bx.toFixed(1)); line.setAttribute("y1", by.toFixed(1));
          line.setAttribute("x2", (bx + (ex - bx) * drawn).toFixed(1)); line.setAttribute("y2", (by + (ey - by) * drawn).toFixed(1));
        });
        g.querySelectorAll(".ring").forEach((ring) => {
          ring.setAttribute("cx", ax.toFixed(1)); ring.setAttribute("cy", ay.toFixed(1)); ring.setAttribute("r", Math.max(0, r * drawn).toFixed(1));
        });
        g.querySelectorAll(".dot").forEach((dot, j) => {
          dot.setAttribute("cx", ax.toFixed(1)); dot.setAttribute("cy", ay.toFixed(1)); dot.setAttribute("r", ((j === 0 ? 8 : 5) * drawn).toFixed(1));
        });
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    reduce.addEventListener("change", onScroll);
    const mo = new MutationObserver(onScroll); // the site adds or drops the `motion` class
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reduce.removeEventListener("change", onScroll);
      mo.disconnect();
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
