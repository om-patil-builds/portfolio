import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header, Footer } from "@/components/shell";
import { LenisProvider } from "@/components/lenis-provider";
import { HomePointerEffects } from "@/components/home-pointer-effects";
import { XRayOverlay } from "@/components/xray-overlay";
import { indexable, siteUrl } from "@/lib/site";

import "./globals.css";
import "./luminous.css";

const sans = localFont({
  src: "./fonts/geist-latin.woff2",
  variable: "--body",
  weight: "100 900",
  display: "swap",
});
const serif = localFont({
  src: "./fonts/instrument-serif-regular.woff2",
  variable: "--serif",
  weight: "400",
  preload: false,
  display: "swap",
});
const mono = localFont({
  src: "./fonts/splinesansmono-latin.woff2",
  variable: "--mono",
  weight: "400 700",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  robots: { index: indexable, follow: indexable },
};
const initialTheme = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t==="dark"||t==="light"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initialTheme }} />
      </head>
      <body id="top">
        <a href="#main" className="skip">
          Skip to content
        </a>
        <HomePointerEffects />
        <XRayOverlay />
        <LenisProvider>
          <Header />
          {children}
          <Footer />
        </LenisProvider>
      </body>
    </html>
  );
}
