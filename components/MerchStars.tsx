"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/**
 * Shiny sand sparkles scattered over the merch page (Mahmud, 27 Dec 2026: "add those shiny stars
 * all over the page a little by little"). Each section gets a few, placed in its margins so they
 * never sit on text. When the section comes into view they pop in one after another, then twinkle
 * slowly, each on its own beat. Reduced motion: they are simply there, still.
 * `stars` is a list of [left %, top %, size px], relative to the section.
 */
const STAR = "M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z";

export default function MerchStars({ stars }: { stars: [number, number, number][] }) {
  const field = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = field.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { el.classList.add("is-in"); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); }
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={field} className="msp-field" aria-hidden="true">
      {stars.map(([x, y, size], n) => (
        // The span carries the animation (compositor); the SVG inside is drawn once.
        <span
          key={n}
          className="msp"
          style={{ left: `${x}%`, top: `${y}%`, "--i": n, "--tw": `${3 + ((n * 7) % 5) * 0.45}s` } as CSSProperties}
        >
          <svg viewBox="0 0 24 24" width={Math.round(size * 1.3)} height={Math.round(size * 1.3)}>
            <path d={STAR} />
          </svg>
        </span>
      ))}
    </span>
  );
}
