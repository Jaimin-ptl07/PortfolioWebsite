import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next, Besley } from "next/font/google";
import "./globals.css";
import { site, absoluteUrl } from "@/config/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { paletteItems } from "@/lib/palette";
import { resumeAvailable } from "@/lib/assets";

const besley = Besley({ subsets: ["latin"], variable: "--font-besley", display: "swap" });
const atkinson = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-atkinson", display: "swap", adjustFontFallback: false });
const atkinsonMono = Atkinson_Hyperlegible_Mono({ subsets: ["latin"], variable: "--font-atkinson-mono", display: "swap", preload: false, adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.title}`, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: site.url,
    siteName: site.name,
    title: `${site.name} | ${site.title}`,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title: `${site.name} | ${site.title}`, description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f6" },
    { media: "(prefers-color-scheme: dark)", color: "#15171a" },
  ],
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: "Applied AI Engineer",
  url: site.url,
  email: `mailto:${site.links.email}`,
  worksFor: { "@type": "Organization", name: "Silver Touch Technologies Ltd." },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Charotar University of Science and Technology" },
  address: { "@type": "PostalAddress", addressLocality: "Surat", addressRegion: "Gujarat", addressCountry: "IN" },
  sameAs: [site.links.linkedin, site.links.github, site.links.medium].filter(Boolean),
  knowsAbout: ["Applied AI", "Document intelligence", "LLM inference", "Retrieval-augmented generation", "Backend engineering"],
  mainEntityOfPage: absoluteUrl("/"),
};

/*
 * Runs before first paint. Applies a theme the visitor chose earlier (so there
 * is no flash of the other theme) and marks the document as scripted, which
 * is what allows draw-in states to start hidden. Without JavaScript neither
 * happens and everything is simply visible in the system theme. If the page's
 * scripts have not started the reveal observer after six seconds (a failed
 * or blocked download), the mark is removed so nothing stays hidden.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add("js");setTimeout(function(){if(!("revealReady" in d.dataset))d.classList.remove("js")},6000);try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark"){d.dataset.theme=t;var c=t==="dark"?"#15171a":"#f4f5f6";document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",c)})}}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const resume = resumeAvailable();
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${besley.variable} ${atkinson.variable} ${atkinsonMono.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <SiteHeader resumeAvailable={resume} paletteItems={paletteItems(resume)} />
        <main id="main">{children}</main>
        <SiteFooter />
        <RevealObserver />
      </body>
    </html>
  );
}
