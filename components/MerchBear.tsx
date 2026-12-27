"use client";

import { useEffect, useRef } from "react";

/**
 * The polar bear in the club hoodie, standing on an iceberg, at the end of the merch page
 * (Mahmud, 27 Dec 2026). He sits inside the glass night-sky card: at the top on phones, on the
 * right on computers. When the card comes into view he rises and fades in once (0.9s strong
 * ease-out), then the iceberg bobs gently as if floating. Reduced motion: he is simply there.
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
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${bp}/merch/bear-berg-708.webp`} srcSet={`${bp}/merch/bear-berg-360.webp 360w, ${bp}/merch/bear-berg-708.webp 708w`} sizes="(min-width: 901px) 210px, 44vw" width={708} height={1124} alt="" loading="lazy" decoding="async" />
    </div>
  );
}
