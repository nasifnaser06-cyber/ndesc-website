"use client";

import { useEffect, useState } from "react";
import { merch, merchFormLink } from "@/content/merch";

/**
 * The merch page's pre-order bar: stays at the bottom of the screen with the Pre-order button
 * (and the price on wider screens). The size buttons were taken out on 26 Dec 2026 (Mahmud);
 * sizes are picked on the form, with the size chart on the page.
 * It stays hidden while the opening screen is in view and while the "Limited stock" box at the
 * end is on screen, since both have their own Pre-order button (Mahmud, 26-27 Dec 2026). It shows
 * only once the opening has scrolled fully off the screen.
 */
export default function MerchBar() {
  const [away, setAway] = useState(true);

  useEffect(() => {
    const opening = document.querySelector(".mhero");
    const end = document.querySelector(".merch-cta");
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target, e.isIntersecting);
        setAway([...seen.values()].some(Boolean));
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    if (opening) io.observe(opening);
    if (end) io.observe(end);
    return () => io.disconnect();
  }, []);

  return (
    <div className={`mbar${away ? " is-away" : ""}`} role="region" aria-label="Pre-order the hoodie" inert={away}>
      <div className="wrap mbar-in">
        <p className="mbar-price">
          <strong>{merch.price}</strong>
          <span>Exclusive Hoodie</span>
        </p>
        <a className="btn merch-btn mbar-go" href={merchFormLink()} target="_blank" rel="noopener noreferrer">
          Pre-order
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
