"use client";

import { useEffect, useRef, useState } from "react";
import { merch } from "@/content/merch";

/**
 * The merch page's scroll story (option C, 26 Dec 2026): the hoodie sits still while the text
 * steps scroll past. It turns from back to front, then round close-ups pop out of the front
 * with a line drawn to the spot they show. Without JavaScript every step's text still reads in order.
 */
const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const RATIO = 1212 / 1000; // height / width of the front picture; the stage box uses the same shape
const LOUPE = 46; // loupe diameter, % of the box width

export default function MerchStory() {
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    // Watch each step's text card. On phones the card is active while it crosses a line about
    // 68% down the screen, just below the hoodie; on wider screens a line about 55% down.
    const cards = steps.current.map((li) => li?.querySelector(".mstory-card")).filter(Boolean) as HTMLElement[];
    const phone = window.matchMedia("(max-width: 900px)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target.parentElement as HTMLElement).dataset.i));
        }
      },
      { rootMargin: phone ? "-68% 0px -31% 0px" : "-55% 0px -44% 0px" },
    );
    cards.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const step = merch.steps[active];
  const zoom = step.zoom;

  return (
    <div className="mstory" id="story" role="region" aria-labelledby="h-story">
      <h2 id="h-story" className="visually-hidden">The hoodie, up close</h2>

      <div className="mstory-stage" aria-hidden="true">
        <div className="mstory-box" data-zoomed={zoom ? "true" : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className={`mframe mframe-back${step.frame === "back" ? " on" : ""}`}
            src={`${bp}/merch/hoodie-back-980.webp`}
            srcSet={`${bp}/merch/hoodie-back-500.webp 500w, ${bp}/merch/hoodie-back-980.webp 980w`}
            sizes="(min-width: 900px) 34rem, 80vw"
            alt=""
            width={980}
            height={883}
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
                  style={{ left: `${lx - r}%`, top: `${(ly - r) / RATIO}%`, width: `${LOUPE}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="mstory-dots">
          {merch.steps.map((s, i) => (
            <span key={s.title} className={i === active ? "on" : undefined} />
          ))}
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
