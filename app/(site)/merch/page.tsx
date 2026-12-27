import type { CSSProperties } from "react";
import { type Locale } from "@/lib/i18n";
import { meta } from "@/lib/view";
import { merch, merchFormLink } from "@/content/merch";
import { starMapLines, starMapRing, starMapSize } from "@/content/merchStarMap";
import { ExternalLink } from "@/components/bits";
import MerchShow from "@/components/MerchShow";
import MerchBar from "@/components/MerchBar";
import MerchCue from "@/components/MerchCue";
import MerchBear from "@/components/MerchBear";
import MerchStars from "@/components/MerchStars";

// ndesc.com/merch: the NDESC Exclusive Hoodie pre-order page.
// Option C, the star map story (Mahmud, 26 Dec 2026): the 1992 star map draws itself, the hoodie
// turns around as you scroll, and a pre-order bar with sizes stays at the bottom. Bold motion.
// Navy and sand from the hoodie poster. The page brings its own backdrop; SiteBg steps aside here.
// The opening and the story are divs, not sections, so the site-wide section intros leave them alone.

const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const title = "Exclusive Hoodie";
const lead = "The first NDESC hoodie: the star map of the sky the day the club was founded, on 360+ GSM fleece. Pre-order for 750 taka.";

export async function generateMetadata() {
  const lang: Locale = "en";
  return meta(lang, "/merch", title, lead, {
    src: "/merch/hoodie-poster-1200.jpg",
    alt: "NDESC Exclusive Hoodie poster: sand hoodie, front and back, on navy",
    width: 1200,
    height: 1200,
  });
}

/** Same stars on every build: a small seeded random number generator (mulberry32). */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SPARK = "M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z";

/** One star layer for the parallax: dots of a size band, spread over a tall box so it can move. */
function StarLayer({ seed, count, r: [r0, r1], o: [o0, o1], className }: { seed: number; count: number; r: [number, number]; o: [number, number]; className: string }) {
  const rnd = seeded(seed);
  const dots = Array.from({ length: count }, () => ({ x: rnd() * 1000, y: rnd() * 1600, r: r0 + rnd() * (r1 - r0), o: o0 + rnd() * (o1 - o0) }));
  return (
    <svg className={`mrise-layer ${className}`} viewBox="0 0 1000 1600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {dots.map((d, i) => (
        <circle key={i} cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={d.r.toFixed(2)} fill="#ffffff" opacity={d.o.toFixed(2)} />
      ))}
    </svg>
  );
}

/** The nearest layer: a few poster sparkles and a big faint copy of the 1992 star map. */
function NearLayer() {
  const rnd = seeded(1992);
  const sparks = Array.from({ length: 11 }, () => ({ x: 40 + rnd() * 920, y: 80 + rnd() * 1440, s: 0.7 + rnd() * 1.3 }));
  return (
    <svg className="mrise-layer mrise-near" viewBox="0 0 1000 1600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="mrise-map" transform="translate(130 260) scale(0.53)">
        {starMapLines.map(([, , d]) => (
          <path key={d} d={d} />
        ))}
      </g>
      {sparks.map((s, i) => (
        <path key={i} d={SPARK} fill="#d9c3ab" transform={`translate(${s.x.toFixed(0)} ${s.y.toFixed(0)}) scale(${s.s.toFixed(2)})`} />
      ))}
    </svg>
  );
}

/** The poster's four-point sparkle. */
function Sparkle({ className, size }: { className: string; size: number }) {
  return (
    // An HTML wrapper carries the animation: twinkling an SVG element itself repaints every frame,
    // a span's transform and opacity run on the compositor.
    <span className={`merch-sparkle ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" width={size} height={size}>
        <path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z" />
      </svg>
    </span>
  );
}

export default async function Merch() {
  const lang: Locale = "en";

  return (
    <>
      <div className="merch-bg" aria-hidden="true" />

      <div className="wrap mhero" role="region" aria-labelledby="h-merch">
        <div className="mhero-art">
        <div className="mhero-map">
          <Sparkle className="s1" size={40} />
          <Sparkle className="s2" size={22} />
          <Sparkle className="s3" size={30} />
          <Sparkle className="s4" size={18} />
          <svg
            className="mmap"
            viewBox={`0 0 ${starMapSize} ${starMapSize}`}
            role="img"
            aria-label={`Star map of the sky above Notre Dame College on ${merch.date}, as printed on the back of the hoodie`}
          >
            <circle className="mmap-ring" cx={starMapRing.cx} cy={starMapRing.cy} r={starMapRing.r} pathLength={1} />
            <g className="mmap-lines">
              {starMapLines.map(([d, a, p]) => (
                <path key={p} d={p} pathLength={1} style={{ "--d": `${(0.25 + d * 1.15 + a * 0.2).toFixed(2)}s` } as CSSProperties} />
              ))}
            </g>
          </svg>
        </div>
        <p className="mhero-date">
          <span>{merch.coords}</span>
          <span>{merch.date}</span>
        </p>
        </div>
        <h1 id="h-merch" className="merch-title mhero-t">
          <span>Exclusive</span>{" "}
          <span className="mhero-word">
            Hoodie
            {/* The polar bear leaning on the word (Mahmud, 27 Dec 2026). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mhero-lean" src={`${bp}/merch/bear-lean-640.webp`} srcSet={`${bp}/merch/bear-lean-360.webp 360w, ${bp}/merch/bear-lean-640.webp 640w`} sizes="(min-width: 901px) 15rem, 30vw" width={640} height={982} alt="" aria-hidden="true" decoding="async" fetchPriority="low" />
          </span>
        </h1>
        <p className="mhero-lead">{merch.lead}</p>
        <p className="mhero-price">{merch.price}</p>
        <div className="mhero-tags">
          <ExternalLink className="btn merch-btn" href={merchFormLink()} lang={lang}>Pre-order now</ExternalLink>
        </div>
        <MerchCue />
      </div>

      <MerchShow
        layers={
          <>
            <StarLayer className="mrise-far" seed={7} count={170} r={[0.7, 1.4]} o={[0.2, 0.55]} />
            <StarLayer className="mrise-mid" seed={28} count={60} r={[1.4, 2.4]} o={[0.45, 0.85]} />
            <NearLayer />
          </>
        }
      />

      <section id="sizes" className="wrap merch-section" aria-labelledby="h-sizes">
        <MerchStars stars={[[-3, 12, 22], [101, 30, 16], [97, 84, 26], [-1, 78, 14]]} />
        <h2 id="h-sizes" className="merch-h2">Size chart</h2>
        <p className="merch-muted">All measurements are in inches. The hoodie has a semi-boxy fit with dropped shoulders.</p>
        <div className="merch-table-wrap">
          <table className="merch-table">
            <thead>
              <tr>
                <th scope="col">Size</th>
                {merch.sizes.map((s) => (
                  <th scope="col" key={s.size}>{s.size}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Chest width</th>
                {merch.sizes.map((s) => (
                  <td key={s.size}>{s.chest}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Body length</th>
                {merch.sizes.map((s) => (
                  <td key={s.size}>{s.length}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="wrap merch-section merch-order" aria-labelledby="h-order">
        <MerchStars stars={[[99, 8, 20], [-3, 46, 26], [102, 70, 14], [3, 96, 16]]} />
        <div className="merch-card">
          <h2 id="h-order" className="merch-h2">Who can order</h2>
          <ul className="merch-who">
            {merch.who.map((w) => (
              <li key={w.title}>
                <strong>{w.title}</strong>
                <span>{w.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap merch-section" aria-labelledby="h-cta">
        <MerchStars stars={[[-2, 6, 18], [100, 18, 24], [-4, 64, 28], [98, 96, 16], [44, -4, 12]]} />
        <div className="merch-cta-zone">
        <MerchBear />
        <div className="merch-cta">
          <Sparkle className="c1" size={30} />
          <Sparkle className="c2" size={18} />
          <h2 id="h-cta" className="merch-h2">Limited stock. Get yours first.</h2>
          <p className="merch-price merch-price-center">
            <strong>{merch.price}</strong>
          </p>
          <ExternalLink className="btn merch-btn" href={merchFormLink()} lang={lang}>Pre-order now</ExternalLink>
        </div>
        </div>
      </section>

      <MerchBar />
    </>
  );
}
