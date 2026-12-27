"use client";

import { useEffect, useRef } from "react";

/**
 * The polar bear in the club hoodie at the end of the merch page (Mahmud, 27 Dec 2026, option D).
 * Phones: he stands on top of the last card. Computers: inside the card's right side, beside the
 * button. When the card comes into view he rises 34px and fades in once (0.9s strong ease-out),
 * then sways slowly by about 2 degrees as if dancing; on a computer, hovering makes him hop.
 * Reduced motion: he is simply there.
 */
const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function MerchBear() {
  const fig = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = fig.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); }
    }, { rootMargin: "0px 0px -18% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={fig} className="mbear" aria-hidden="true">
      <i className="mbear-shadow" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${bp}/merch/bear-640.webp`} srcSet={`${bp}/merch/bear-360.webp 360w, ${bp}/merch/bear-640.webp 640w`} sizes="(min-width: 901px) 300px, 62vw" width={640} height={936} alt="" loading="lazy" decoding="async" />
    </div>
  );
}
