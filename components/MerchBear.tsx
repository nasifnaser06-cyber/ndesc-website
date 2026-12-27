"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The polar bear in the club hoodie at the end of the merch page (Mahmud, 27 Dec 2026).
 * Preview build: four ways to bring him in, picked with ?bear=a|b|c|d in the address.
 *   A  stands beside the card (above it on phones) and rises in once.
 *   B  peeks up from behind the card's top edge, tied to the scroll.
 *   C  rises from the bottom of the screen, tilted, and lands, like the hoodie's first arrival.
 *   D  as A, then a slow small sway, and a hop on hover (computers only).
 * Reduced motion: he is simply there, no movement.
 */
const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
type Variant = "a" | "b" | "c" | "d";
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

export default function MerchBear() {
  const [v, setV] = useState<Variant>("a");
  const fig = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("bear");
    if (q === "b" || q === "c" || q === "d") setV(q);
  }, []);

  useEffect(() => {
    const el = fig.current, im = img.current;
    if (!el || !im) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const card = el.parentElement?.querySelector(".merch-cta") as HTMLElement | null;
    el.classList.remove("is-in");
    im.style.transform = "";
    if (reduce) { el.classList.add("is-in"); return; }

    if (v === "a" || v === "d") {
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { rootMargin: "0px 0px -18% 0px" });
      io.observe(el);
      return () => io.disconnect();
    }

    // B and C follow the scroll, so they reverse on the way back up.
    let raf = 0;
    const draw = () => {
      raf = 0;
      if (!card) return;
      const vh = window.innerHeight;
      const top = card.getBoundingClientRect().top;
      if (v === "b") {
        // The card's top edge travels from the bottom of the screen to 45% up it: the bear climbs out from behind.
        const p = easeOut(clamp((vh - top) / (vh * 0.55)));
        im.style.transform = `translate3d(0, ${((1 - p) * 62 + 4).toFixed(2)}%, 0)`;
      } else {
        const p = easeOut(clamp((vh * 1.05 - top) / (vh * 0.6)));
        const phone = window.innerWidth <= 900;
        const tilt = phone ? -16 : -22, s0 = phone ? 0.86 : 0.8;
        im.style.transform = `translate3d(0, ${((1 - p) * vh * 0.6).toFixed(1)}px, 0) rotate(${((1 - p) * tilt).toFixed(2)}deg) scale(${(s0 + (1 - s0) * p).toFixed(4)})`;
        im.style.opacity = p > 0 ? "1" : "0";
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); im.style.opacity = ""; };
  }, [v]);

  return (
    <div ref={fig} className={`mbear mbear-${v}`} aria-hidden="true">
      <i className="mbear-shadow" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src={`${bp}/merch/bear-640.webp`} srcSet={`${bp}/merch/bear-360.webp 360w, ${bp}/merch/bear-640.webp 640w`} sizes="(min-width: 900px) 340px, 62vw" width={640} height={936} alt="" loading="lazy" decoding="async" />
    </div>
  );
}
