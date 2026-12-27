"use client";

/**
 * "See the hoodie" in the merch opening (Mahmud, 27 Dec 2026). A tap jumps straight to the first
 * picture of the scroll show: the back of the hoodie, landed, with "The back print" text beside it.
 * From there the visitor keeps scrolling through the rest. The show's own catch-up brings the
 * hoodie up in a short rise as it arrives.
 * Without JavaScript, or with reduced motion (the show is then a plain list), it is an ordinary
 * link to the top of the story.
 */
const LANDED = 1.1; // screens into the show: the hoodie has landed and its first text is fully shown

export default function MerchCue() {
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const show = document.getElementById("story");
    if (!show || !document.documentElement.classList.contains("motion")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const top = show.getBoundingClientRect().top + window.scrollY + LANDED * window.innerHeight;
    window.scrollTo({ top, behavior: "instant" });
    history.replaceState(null, "", "#story");
  };

  return (
    <a className="mhero-cue" href="#story" onClick={go}>
      See the hoodie
      <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    </a>
  );
}
