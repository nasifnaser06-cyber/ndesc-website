"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Parallax rise on the merch page (preview, 27 Dec 2026), after Mahmud's reference
 * (@edgedotdesign "Parallax Website Animation in Figma"): as you scroll, the opening headline
 * drifts up and fades, the hoodie rises from the bottom edge tilted and turns upright, and the
 * star layers behind it move at different speeds for depth. Lands next to a short line of text.
 *
 * Everything is tied to scroll position, so it plays backwards when scrolling up. This component
 * only measures the scroll and writes a few numbers as CSS variables; globals.css moves things.
 *   --p     0 to 1 through the pinned part of the section
 *   --rise  eased 0 to 1, the hoodie's climb (done by 70% of the way)
 *   --text  eased 0 to 1, the landing text (from 55% to 85%)
 *   --h     0 to 1 on the opening (.mhero), its drift away over the first 70% of a screen
 * Reduced motion: everything shows in its landed position, nothing moves with the scroll.
 */
export default function MerchRise({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const hero = document.querySelector<HTMLElement>(".mhero");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    let raf = 0;

    const update = () => {
      raf = 0;
      if (reduce.matches) {
        el.style.setProperty("--p", "1");
        el.style.setProperty("--rise", "1");
        el.style.setProperty("--text", "1");
        hero?.style.setProperty("--h", "0");
        return;
      }
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      el.style.setProperty("--p", p.toFixed(4));
      el.style.setProperty("--rise", ease(clamp(p / 0.7)).toFixed(4));
      el.style.setProperty("--text", ease(clamp((p - 0.55) / 0.3)).toFixed(4));
      if (hero) hero.style.setProperty("--h", clamp(window.scrollY / (vh * 0.7)).toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    reduce.addEventListener("change", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reduce.removeEventListener("change", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className="mrise" role="region" aria-labelledby="h-rise">
      {children}
    </div>
  );
}
