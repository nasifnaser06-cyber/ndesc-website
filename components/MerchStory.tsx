"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { merch } from "@/content/merch";

/**
 * The merch page's scroll story (option C, 26 Dec 2026): the hoodie sits still while the text
 * steps scroll past. It turns from back to front, then round close-ups pop out of the front
 * with a line drawn to the spot they show.
 * The hoodie can also be swiped left and right, or stepped with the arrows and dots (Mahmud,
 * 26 Dec 2026: on phones it looked like a carousel that would not slide). Swiping moves the
 * page to that step's text, so scrolling and swiping always agree.
 * Without JavaScript every step's text still reads in order.
 */
const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const RATIO = 1212 / 1000; // height / width of the front picture; the stage box uses the same shape
const LOUPE = 46; // loupe diameter, % of the box width
const N = merch.steps.length;

/**
 * Phones (Mahmud, 26 Dec 2026): the hoodie keeps the top 2/5 of the screen; the text cards rise
 * from the bottom of the screen and slide away under the hoodie. A card becomes current once its
 * top passes halfway up the screen, and a swipe brings the card's top to just under the hoodie.
 * Wider screens: a card is current while it crosses a line 55% down, and a swipe centres it there.
 */
const isPhone = () => window.matchMedia("(max-width: 900px)").matches;
const PHONE_LINE = 0.5;
const PHONE_CARD_TOP = 0.44;
const WIDE_LINE = 0.55;

export default function MerchStory() {
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  const lockUntil = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const cards = steps.current.map((li) => li?.querySelector(".mstory-card")).filter(Boolean) as HTMLElement[];
    const line = isPhone() ? PHONE_LINE : WIDE_LINE;
    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockUntil.current) return; // a swipe is moving the page; it already set the step
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target.parentElement as HTMLElement).dataset.i));
        }
      },
      { rootMargin: `-${Math.round(line * 100)}% 0px -${Math.round((1 - line) * 100) - 1}% 0px` },
    );
    cards.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /** Show step i and bring its text card to the reading line. */
  const goTo = useCallback((i: number) => {
    const next = Math.max(0, Math.min(N - 1, i));
    setActive(next);
    const card = steps.current[next]?.querySelector(".mstory-card") as HTMLElement | null;
    if (!card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = card.getBoundingClientRect();
    const top = isPhone()
      ? window.scrollY + r.top - window.innerHeight * PHONE_CARD_TOP
      : window.scrollY + r.top + r.height / 2 - window.innerHeight * WIDE_LINE;
    lockUntil.current = Date.now() + (reduce ? 150 : 900);
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }, []);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x, dy = t.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) goTo(active + (dx < 0 ? 1 : -1));
  };

  const step = merch.steps[active];
  const zoom = step.zoom;

  return (
    <div className="mstory" id="story" role="region" aria-labelledby="h-story">
      <h2 id="h-story" className="visually-hidden">The hoodie, up close</h2>

      <div className="mstory-stage">
        <div className="mstory-box" data-zoomed={zoom ? "true" : undefined} aria-hidden="true" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`mframe mframe-back${step.frame === "back" ? " on" : ""}`}
            src={`${bp}/merch/hoodie-back-980.webp`}
            srcSet={`${bp}/merch/hoodie-back-500.webp 500w, ${bp}/merch/hoodie-back-980.webp 980w`}
            sizes="(min-width: 900px) 34rem, 80vw"
            alt=""
            width={980}
            height={883}
            draggable={false}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`mframe mframe-front${step.frame === "front" ? " on" : ""}`}
            src={`${bp}/merch/hoodie-front-1000.webp`}
            srcSet={`${bp}/merch/hoodie-front-520.webp 520w, ${bp}/merch/hoodie-front-1000.webp 1000w`}
            sizes="(min-width: 900px) 30rem, 70vw"
            alt=""
            width={1000}
            height={1212}
            draggable={false}
          />
          {(Object.keys(merch.zooms) as (keyof typeof merch.zooms)[]).map((key) => {
            const z = merch.zooms[key];
            const ax = z.anchor[0] * 100, ay = z.anchor[1] * 100 * RATIO;
            const lx = z.at[0] * 100, ly = z.at[1] * 100 * RATIO;
            const r = LOUPE / 2;
            const dist = Math.hypot(ax - lx, ay - ly) || 1;
            const ex = lx + ((ax - lx) / dist) * r, ey = ly + ((ay - ly) / dist) * r;
            return (
              <div className={`mloupe${zoom === key ? " on" : ""}`} key={key}>
                <svg viewBox={`0 0 100 ${100 * RATIO}`} className="mloupe-line">
                  <path d={`M${ax} ${ay} L${ex.toFixed(2)} ${ey.toFixed(2)}`} pathLength={1} />
                  <circle cx={ax} cy={ay} r={1.4} />
                </svg>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${bp}/merch/${z.src}`}
                  alt=""
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  style={{ left: `${lx - r}%`, top: `${(ly - r) / RATIO}%`, width: `${LOUPE}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="mstory-nav">
          <button type="button" className="mstory-arrow" aria-label="Previous view" onClick={() => goTo(active - 1)} disabled={active === 0}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 6-6 6 6 6" /></svg>
          </button>
          <div className="mstory-dots">
            {merch.steps.map((s, i) => (
              <button
                type="button"
                key={s.title}
                className={i === active ? "on" : undefined}
                aria-label={`Show ${s.kicker.toLowerCase()}: ${s.title}`}
                aria-current={i === active ? "step" : undefined}
                onClick={() => goTo(i)}
              >
                <span />
              </button>
            ))}
          </div>
          <button type="button" className="mstory-arrow" aria-label="Next view" onClick={() => goTo(active + 1)} disabled={active === N - 1}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        </div>
      </div>

      <ol className="mstory-steps">
        {merch.steps.map((s, i) => (
          <li
            key={s.title}
            className={`mstory-step${i === active ? " on" : ""}`}
            data-i={i}
            ref={(el) => {
              steps.current[i] = el;
            }}
          >
            <div className="mstory-card">
              <p className="merch-kicker">{s.kicker}</p>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              {s.note && <p className="mstory-note">{s.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
