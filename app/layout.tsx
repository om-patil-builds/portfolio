import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import localFont from "next/font/local";
import { Header, Footer } from "@/components/shell";
import { LenisProvider } from "@/components/lenis-provider";
import { HomePointerEffects } from "@/components/home-pointer-effects";
import { XRayOverlay } from "@/components/xray-overlay";
import { indexable, siteUrl } from "@/lib/site";

import "./globals.css";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--body",
  display: "swap",
});
const serif = localFont({
  src: "./fonts/instrument-serif-regular.woff2",
  variable: "--serif",
  weight: "400",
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
  applicationName: "Om Patil",
  appleWebApp: {
    capable: true,
    title: "Om Patil",
    statusBarStyle: "black-translucent",
  },
  robots: { index: indexable, follow: indexable },
};

export const viewport: Viewport = {
  themeColor: "#141516",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
    >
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
