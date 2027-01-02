import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import localFont from "next/font/local";
import { Header, Footer } from "@/components/shell";
import { LenisProvider } from "@/components/lenis-provider";
import { HomePointerEffects } from "@/components/home-pointer-effects";
import { XRayOverlay } from "@/components/xray-overlay";
import { siteUrl } from "@/lib/site";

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

  title: "Om Patil | Full Stack & MERN Stack Developer",

  description:
    "Om Patil is a Full Stack Developer and freelancer based in Nashik, India. Explore his MERN stack projects, experience, technical skills, and freelance services.",

  robots: {
    index: true,
    follow: true,
  },

  alternates: {
    canonical: "https://portfolio-six-plum-93.vercel.app/",
  },

  openGraph: {
    title: "Om Patil | Full Stack & MERN Stack Developer",
    description:
      "Explore Om Patil's portfolio, full-stack development projects, technical skills, and freelance services.",
    url: "https://portfolio-six-plum-93.vercel.app/",
    siteName: "Om Patil Portfolio",
    type: "website",
    locale: "en_IN",
  },

  twitter: {
    card: "summary",
    title: "Om Patil | Full Stack Developer",
    description:
      "Full Stack Developer and freelancer based in Nashik, India. Explore my projects and experience.",
  },

  verification: {
    google: "PASTE_GOOGLE_VERIFICATION_CODE_HERE",
  },

  appleWebApp: {
    capable: true,
    title: "Om Patil",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#141516",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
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