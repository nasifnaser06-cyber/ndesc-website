"use client";

import { useEffect, useState } from "react";
import { merch, merchFormLink } from "@/content/merch";

/**
 * The merch page's pre-order bar (26 Dec 2026): stays at the bottom of the screen with the price,
 * the four sizes and the Pre-order button. Tapping a size shows its measurements and opens the
 * form with that size already picked. Tapping it again clears it.
 * It slides away while the "Limited stock" box at the end is on screen, since that box has its
 * own Pre-order button (Mahmud, 26 Dec 2026).
 */
export default function MerchBar() {
  const [size, setSize] = useState<string | null>(null);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const end = document.querySelector(".merch-cta");
    if (!end) return;
    const io = new IntersectionObserver(([e]) => setAway(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(end);
    return () => io.disconnect();
  }, []);
  const picked = merch.sizes.find((s) => s.size === size);

  return (
    <div className={`mbar${away ? " is-away" : ""}`} role="region" aria-label="Pre-order the hoodie" inert={away}>
      <div className="wrap mbar-in">
        <p className="mbar-price">
          <strong>{merch.price}</strong>
          <span>Exclusive Hoodie</span>
        </p>
        <div className="mbar-pick">
          <div className="mbar-sizes" role="group" aria-label="Size">
            {merch.sizes.map((s) => (
              <button
                key={s.size}
                type="button"
                className="mbar-size"
                aria-pressed={size === s.size}
                onClick={() => setSize(size === s.size ? null : s.size)}
              >
                {s.size}
              </button>
            ))}
          </div>
          <p className="mbar-fit" aria-live="polite" aria-atomic="true" data-picked={picked ? "true" : undefined}>
            {picked ? `${picked.size}: chest ${picked.chest} in, length ${picked.length} in` : "Tap a size to see its measurements"}
          </p>
        </div>
        <a className="btn merch-btn mbar-go" href={merchFormLink(size)} target="_blank" rel="noopener noreferrer">
          {size ? `Pre-order ${size}` : "Pre-order"}
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
