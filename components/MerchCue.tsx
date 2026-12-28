"use client";

/**
 * "Keep scrolling ↓" in the merch opening (was "See the hoodie"; renamed by Mahmud, 27 Dec 2026). A tap glides the page down to the
 * first picture of the scroll show: the back of the hoodie, landed, with "The back print" text
 * beside it. The glide is slow enough (about 2.2s, eased in and out) for the visitor to watch the
 * hoodie rise on the way. Touching, scrolling or pressing a key during the glide stops it there.
 * From the landing the visitor keeps scrolling through the rest.
 * Without JavaScript, or with reduced motion (the show is then a plain list), it is an ordinary
 * link to the top of the story.
 */
import { glideIntoShow } from "@/lib/merchGlide";

const LANDED = 0.75; // screens into the show: the hoodie has landed and its first text is fully shown (MerchShow K = 0.75)

export default function MerchCue() {
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // The glide is shared with the "Keep scrolling" links inside the show (lib/merchGlide.ts).
    if (glideIntoShow(LANDED)) e.preventDefault();
  };

  return (
    <a className="mhero-cue" href="#story" onClick={go}>
      Keep scrolling <span className="mhero-cue-arrow" aria-hidden="true">↓</span>
    </a>
  );
}
