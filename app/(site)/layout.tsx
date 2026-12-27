import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter/wght.css";
import "../globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import SiteBg from "@/components/SiteBg";
import { type Locale } from "@/lib/i18n";
import { site } from "@/content/site";
import { ui } from "@/content/ui";
// Runs before the first paint. `js` lets the phone menu hide; `motion` lets sections wait for
// their scroll intro. If the site's script has not started 1.5s after the page has finished
// loading (or 10s at the latest), show everything. The old fixed 2.5s fired on slow phones while the
// script was still on its way, so the page switched to its still version mid-entrance (27 Dec 2026).
const motionBoot =
  "(function(){var d=document.documentElement;d.classList.add('js','motion');" +
  "function f(){if(!window.__ndescMotion)d.classList.remove('motion')}" +
  "addEventListener('load',function(){setTimeout(f,1500)});setTimeout(f,10000)})()";

const siteUrl = process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "http://localhost:3000";

// The site is English only, served without a language prefix (ndesc.com/ness/, not /en/ness/).
const lang: Locale = "en";

export async function generateMetadata(): Promise<Metadata> {
  const l = lang;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: site.name, template: `%s | ${site.name}` },
    icons: {
      icon: [
        { url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/favicon.ico`, sizes: "16x16 32x32 48x48" },
        { url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/favicon-48.png`, sizes: "48x48", type: "image/png" },
        { url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/favicon-32.png`, sizes: "32x32", type: "image/png" },
        { url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icon-192.png`, sizes: "192x192", type: "image/png" },
      ],
      apple: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/apple-touch-icon.png`,
    },
  };
}

export const viewport: Viewport = { themeColor: "#0F1E36", colorScheme: "dark" };

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-lang={lang}>
      <head>
        {/* Lets the CSS hide the phone menu only when the menu button can work. */}
        <script dangerouslySetInnerHTML={{ __html: motionBoot }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          {ui.skip}
        </a>
        <SiteBg />
        <Header lang={lang} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer lang={lang} />
        <Motion />
      </body>
    </html>
  );
}
