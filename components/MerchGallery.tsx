"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { merch } from "@/content/merch";

/**
 * "See the hoodie" (Mahmud, 27 Dec 2026): opens a full-screen picture gallery of the hoodie,
 * its fabric and the GSM, plain pictures with a short caption, swiped left and right like the
 * old swipe story. Arrows, dots and the keyboard arrow keys do the same on a computer.
 * Built on <dialog> (Escape closes it, focus stays inside) and a scroll-snap track, so the
 * swipe is the browser's own and follows the finger.
 * Without JavaScript the link just scrolls down to the show.
 */
const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const slides: { src: string; w: number; h: number; alt: string; cap: string; full: boolean; hi?: string }[] = [
  { src: "/merch/hoodie-front-1000.webp", w: 1000, h: 1212, alt: "Front of the sand hoodie with the small navy club emblem on the chest", cap: "Front", full: true, hi: "/merch/hoodie-front-2000.webp 2000w" },
  { src: "/merch/hoodie-back-980.webp", w: 980, h: 883, alt: `Back of the sand hoodie with the navy star map of ${merch.date}`, cap: "Back: the 1992 star map", full: true, hi: "/merch/hoodie-back-1960.webp 1960w" },
  { src: "/merch/zoom-emblem-480.webp", w: 480, h: 480, alt: "Close-up of the navy club emblem printed on the chest", cap: "The club emblem", full: false },
  { src: "/merch/zoom-fleece-480.webp", w: 480, h: 480, alt: "Close-up of the thick, soft sand fleece", cap: "360+ GSM heavyweight fleece", full: false },
  { src: "/merch/zoom-hood-480.webp", w: 480, h: 480, alt: "Close-up of the lined hood", cap: "The hood", full: false },
];
const N = slides.length;

export default function MerchGallery() {
  const dlg = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  const go = useCallback((n: number) => {
    const t = track.current;
    if (!t) return;
    const next = Math.max(0, Math.min(N - 1, n));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollTo({ left: next * t.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }, []);

  const open = (e: React.MouseEvent) => {
    const d = dlg.current;
    if (!d || typeof d.showModal !== "function") return; // very old browser: keep the plain link
    e.preventDefault();
    document.documentElement.classList.add("mgal-lock");
    d.showModal();
    if (track.current) track.current.scrollLeft = 0;
    setI(0);
  };
  const close = () => dlg.current?.close();

  useEffect(() => {
    const d = dlg.current;
    const t = track.current;
    if (!d || !t) return;
    const onClose = () => document.documentElement.classList.remove("mgal-lock");
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setI(Math.round(t.scrollLeft / Math.max(1, t.clientWidth))));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(Math.round(t.scrollLeft / t.clientWidth) + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(Math.round(t.scrollLeft / t.clientWidth) - 1); }
    };
    d.addEventListener("close", onClose);
    d.addEventListener("keydown", onKey);
    t.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      d.removeEventListener("close", onClose);
      d.removeEventListener("keydown", onKey);
      t.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("mgal-lock");
    };
  }, [go]);

  return (
    <>
      <a className="mhero-cue" href="#story" onClick={open} aria-haspopup="dialog">
        See the hoodie
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
      </a>

      <dialog ref={dlg} className="mgal" aria-label="Hoodie pictures" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="mgal-top">
          <p className="mgal-count" aria-live="polite">{i + 1} / {N}</p>
          <button type="button" className="mgal-close" onClick={close} aria-label="Close the pictures">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <div ref={track} className="mgal-track" tabIndex={0} aria-roledescription="carousel">
          {slides.map((s, n) => (
            <figure key={s.src} className={`mgal-slide${s.full ? "" : " is-close"}`} aria-roledescription="slide" aria-label={`${n + 1} of ${N}`}>
              <img src={`${bp}${s.src}`} srcSet={s.hi ? `${bp}${s.src} ${s.w}w, ${bp}${s.hi}` : undefined} sizes={s.hi ? "(min-width: 901px) 70vw, 100vw" : undefined} width={s.w} height={s.h} alt={s.alt} loading={n < 2 ? "eager" : "lazy"} decoding="async" draggable={false} />
              <figcaption>{s.cap}</figcaption>
            </figure>
          ))}
        </div>

        <div className="mgal-nav">
          <button type="button" className="mgal-arrow" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous picture">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 6-6 6 6 6" /></svg>
          </button>
          <div className="mgal-dots">
            {slides.map((s, n) => (
              <button key={s.src} type="button" className={`mgal-dot${n === i ? " is-on" : ""}`} onClick={() => go(n)} aria-label={`Picture ${n + 1}: ${s.cap}`} aria-current={n === i ? "true" : undefined} />
            ))}
          </div>
          <button type="button" className="mgal-arrow" onClick={() => go(i + 1)} disabled={i === N - 1} aria-label="Next picture">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        </div>
      </dialog>
    </>
  );
}
