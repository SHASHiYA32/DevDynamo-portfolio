import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "./globals.css";
import Preloader from "@/src/components/Preloader";
import SmoothScroll from "@/src/components/SmoothScroll";
import Header from "@/src/components/Header";
import Footer from "@/src/components/sections/Footer";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DevDynamo | Websites and apps for startups",
  description:
    "DevDynamo builds high-performance websites, web apps and software for forward-thinking startups. Based in Sri Lanka.",
  icons: { icon: "/logo/DevDynamo.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F1F1F4" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0E" },
  ],
};

// Runs before first paint so the theme never flashes.
const themeScript = `(function(){try{var t=localStorage.getItem("dd-theme");if(!t){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} is-loading`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <noscript>
          <style>{`.preloader{display:none!important}html.is-loading{overflow:auto!important}.header,.hero__cta{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <Preloader />
        <SmoothScroll />
        <Header />
        <main id="main" className="page-main">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
