"use client";

import { useEffect, useState } from "react";
import { merch, merchFormLink } from "@/content/merch";

/**
 * The merch page's pre-order bar: stays at the bottom of the screen with the Pre-order button
 * (and the price on wider screens). The size buttons were taken out on 26 Dec 2026 (Mahmud);
 * sizes are picked on the form, with the size chart on the page.
 * It slides away while the "Limited stock" box at the end is on screen, since that box has its
 * own Pre-order button.
 */
export default function MerchBar() {
  const [away, setAway] = useState(false);

  useEffect(() => {
    const end = document.querySelector(".merch-cta");
    if (!end) return;
    const io = new IntersectionObserver(([e]) => setAway(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(end);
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
