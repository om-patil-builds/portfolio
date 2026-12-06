import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header, Footer } from "@/components/shell";
import { indexable, siteUrl } from "@/lib/site";
import { ScrollProgress } from "@/components/scroll-progress";
import "./globals.css";

const sans = localFont({ src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2", variable: "--geist", weight: "100 900", display: "swap" });
const mono = localFont({ src: "../node_modules/next/dist/next-devtools/server/font/geist-mono-latin.woff2", variable: "--mono", weight: "100 900", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: siteUrl,
  robots: { index: indexable, follow: indexable },
};
const initialTheme = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t==="dark"||t==="light"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable}`}>
    <head><script dangerouslySetInnerHTML={{ __html: initialTheme }}/></head>
    <body id="top"><a href="#main" className="skip">Skip to content</a><ScrollProgress /><Header />{children}<Footer /></body>
  </html>;
}
