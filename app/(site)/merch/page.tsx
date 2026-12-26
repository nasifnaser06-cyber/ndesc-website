import { type Locale } from "@/lib/i18n";
import { meta } from "@/lib/view";
import { site } from "@/content/site";
import { merch } from "@/content/merch";
import { ContactLink, ExternalLink } from "@/components/bits";

// ndesc.com/merch: the NDESC Exclusive Hoodie pre-order page (26 Dec 2026).
// Navy and sand, matching the hoodie poster: Montserrat caps, four-point sparkles, the club seal and
// the 1992 star map. The page brings its own navy backdrop (.merch-bg); SiteBg steps aside here.

const title = "Exclusive Hoodie";
const lead = "The first NDESC hoodie: semi-boxy, drop shoulder, 360+ GSM fleece, with the star map of the sky the day the club was founded. Pre-order for 750 taka.";

export async function generateMetadata() {
  const lang: Locale = "en";
  return meta(lang, "/merch", title, lead, {
    src: "/merch/hoodie-poster-1200.jpg",
    alt: "NDESC Exclusive Hoodie poster: sand hoodie, front and back, on navy",
    width: 1200,
    height: 1200,
  });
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
  const img = (name: string, w: number) => `${bp}/merch/${name}-${w}.webp`;

  return (
    <>
      <div className="merch-bg" aria-hidden="true" style={{ ["--merch-map" as string]: `url("${img("star-map-line", 900)}")` }} />

      <section className="wrap merch-hero" aria-labelledby="h-merch">
        <div className="merch-hero-copy">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="merch-seal" src={img("seal", 200)} alt="Notre Dame Eco and Space Club seal, since 1992" width={200} height={200} />
          <p className="merch-kicker">{merch.kicker}</p>
          <h1 id="h-merch" className="merch-title">
            <span>Exclusive</span> Hoodie
          </h1>
          <p className="merch-fit">
            {merch.fit.map((f, i) => (
              <span key={f}>
                {i > 0 && <span className="merch-dot" aria-hidden="true">•</span>}
                {f}
              </span>
            ))}
          </p>
          <p className="merch-tags">
            <span className="merch-tag">Pre-order now</span>
            <span className="merch-stock">Limited stock</span>
          </p>
          <p className="merch-price">
            <strong>{merch.price}</strong>
            <span>{merch.priceNote}</span>
          </p>
          <div className="merch-actions">
            <ExternalLink className="btn merch-btn" href={merch.formUrl} lang={lang}>Pre-order now</ExternalLink>
            <a className="btn btn-secondary merch-btn-ghost" href="#sizes">Size chart</a>
          </div>
        </div>

        <div className="merch-hero-art">
          <Sparkle className="s1" size={46} />
          <Sparkle className="s2" size={26} />
          <Sparkle className="s3" size={34} />
          <Sparkle className="s4" size={20} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="merch-front"
            src={img("hoodie-front", 1000)}
            srcSet={`${img("hoodie-front", 520)} 520w, ${img("hoodie-front", 1000)} 1000w`}
            sizes="(min-width: 900px) 30rem, 62vw"
            alt="Front of the sand hoodie with the small navy club emblem on the chest"
            width={1000}
            height={1230}
            fetchPriority="high"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="merch-back"
            src={img("hoodie-back", 980)}
            srcSet={`${img("hoodie-back", 500)} 500w, ${img("hoodie-back", 980)} 980w`}
            sizes="(min-width: 900px) 26rem, 55vw"
            alt="Back of the hoodie with a large navy star map and the date 28 October 1992"
            width={980}
            height={882}
          />
        </div>
      </section>

      <section className="wrap merch-section" aria-labelledby="h-details">
        <h2 id="h-details" className="merch-h2">The details</h2>
        <ul className="merch-details">
          {merch.details.map((d) => (
            <li key={d.title} className="merch-detail">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(d.image, d.width)} alt={d.alt} width={d.width} height={d.height} loading="lazy" decoding="async" />
              <h3>{d.title}</h3>
              <p>{d.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap merch-section merch-story" aria-labelledby="h-story">
        <figure className="merch-map">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img("star-map", 1200)}
            srcSet={`${img("star-map", 640)} 640w, ${img("star-map", 1200)} 1200w`}
            sizes="(min-width: 900px) 30rem, 90vw"
            alt={`The star map printed on the back: constellation lines inside a circle, with ${merch.story.coords} and ${merch.story.date} below it`}
            width={1200}
            height={1200}
            loading="lazy"
            decoding="async"
          />
        </figure>
        <div className="merch-story-copy">
          <p className="merch-kicker">{merch.story.kicker}</p>
          <h2 id="h-story" className="merch-h2">{merch.story.title}</h2>
          {merch.story.text.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <p className="merch-muted">{merch.story.front}</p>
        </div>
      </section>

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
            {merch.steps.map((s) => (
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
          <span>{merch.priceNote}</span>
        </p>
        <ExternalLink className="btn merch-btn" href={merch.formUrl} lang={lang}>Pre-order now</ExternalLink>
        <div className="merch-follow">
          <p className="merch-muted">Questions? Message us at ndesc.official.</p>
          <ul className="contact-links">
            <li><ContactLink kind="facebook" value={site.social.facebook} lang={lang} /></li>
            <li><ContactLink kind="instagram" value={site.social.instagram} lang={lang} /></li>
          </ul>
        </div>
        </div>
      </section>
    </>
  );
}
