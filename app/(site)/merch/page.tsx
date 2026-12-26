import type { CSSProperties } from "react";
import { type Locale } from "@/lib/i18n";
import { meta } from "@/lib/view";
import { site } from "@/content/site";
import { merch, merchFormLink } from "@/content/merch";
import { starMapLines, starMapRing, starMapSize } from "@/content/merchStarMap";
import { ContactLink, ExternalLink } from "@/components/bits";
import MerchStory from "@/components/MerchStory";
import MerchRise from "@/components/MerchRise";
import MerchBar from "@/components/MerchBar";

// ndesc.com/merch: the NDESC Exclusive Hoodie pre-order page.
// Option C, the star map story (Mahmud, 26 Dec 2026): the 1992 star map draws itself, the hoodie
// turns around as you scroll, and a pre-order bar with sizes stays at the bottom. Bold motion.
// Navy and sand from the hoodie poster. The page brings its own backdrop; SiteBg steps aside here.
// The opening and the story are divs, not sections, so the site-wide section intros leave them alone.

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
    <svg className={`merch-sparkle ${className}`} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z" />
    </svg>
  );
}

export default async function Merch() {
  const lang: Locale = "en";
  const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  return (
    <>
      <div className="merch-bg" aria-hidden="true" />

      <div className="wrap mhero" role="region" aria-labelledby="h-merch">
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
          {/* The real artwork, faded in once the drawing ends so the result matches the print exactly. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mmap-art" src={`${bp}/merch/star-map-sand-1100.webp`} alt="" width={1100} height={1100} fetchPriority="high" />
        </div>
        <p className="mhero-date">
          <span>{merch.coords}</span>
          <span>{merch.date}</span>
        </p>
        <p className="merch-kicker mhero-k">{merch.kicker}</p>
        <h1 id="h-merch" className="merch-title mhero-t">
          <span>Exclusive</span> Hoodie
        </h1>
        <p className="mhero-lead">{merch.lead}</p>
        <p className="mhero-tags">
          <span className="merch-tag">Pre-order now</span>
          <span className="merch-stock">Limited stock</span>
        </p>
        <a className="mhero-cue" href="#story">
          See the hoodie
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
        </a>
      </div>

      <MerchRise>
        <div className="mrise-stage">
          <StarLayer className="mrise-far" seed={7} count={170} r={[0.7, 1.4]} o={[0.2, 0.55]} />
          <StarLayer className="mrise-mid" seed={28} count={60} r={[1.4, 2.4]} o={[0.45, 0.85]} />
          <NearLayer />
          <div className="wrap mrise-grid">
            <div className="mrise-copy">
              <p className="merch-kicker">The back print</p>
              <h2 id="h-rise" className="merch-h2 mrise-title">Wear the night the club was born</h2>
              <p className="mrise-lead">The star map on the back is the sky above Notre Dame College on {merch.date}. Keep scrolling to see every detail.</p>
            </div>
            <div className="mrise-hoodie">
              <span className="mrise-glow" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${bp}/merch/hoodie-back-980.webp`}
                srcSet={`${bp}/merch/hoodie-back-500.webp 500w, ${bp}/merch/hoodie-back-980.webp 980w`}
                sizes="(min-width: 900px) 34rem, 80vw"
                alt="Back of the hoodie with the large navy star map and the date 28 October 1992"
                width={980}
                height={883}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </MerchRise>

      <MerchStory />

      <section id="sizes" className="wrap merch-section" aria-labelledby="h-sizes">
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
        <div className="merch-card">
          <h2 className="merch-h2">How to pre-order</h2>
          <ol className="merch-steps">
            {merch.howTo.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap merch-section" aria-labelledby="h-cta">
        <div className="merch-cta">
          <Sparkle className="c1" size={30} />
          <Sparkle className="c2" size={18} />
          <h2 id="h-cta" className="merch-h2">Limited stock. Get yours first.</h2>
          <p className="merch-price merch-price-center">
            <strong>{merch.price}</strong>
          </p>
          <ExternalLink className="btn merch-btn" href={merchFormLink()} lang={lang}>Pre-order now</ExternalLink>
          <div className="merch-follow">
            <p className="merch-muted">Questions?</p>
            <p className="merch-contact">Contact us</p>
            <ul className="contact-links">
              <li><ContactLink kind="facebook" value={site.social.facebook} lang={lang} /></li>
              <li><ContactLink kind="instagram" value={site.social.instagram} lang={lang} /></li>
            </ul>
          </div>
        </div>
      </section>

      <MerchBar />
    </>
  );
}
