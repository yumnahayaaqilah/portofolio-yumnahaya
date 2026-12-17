import type { Metadata, Viewport } from "next";
import "@fontsource-variable/schibsted-grotesk/index.css";
import Nav from "@/components/Nav";
import Providers from "@/components/Providers";
import "./globals.css";

const title = "Yumna Haya Aqilah, machine learning and AI engineering";
const description =
  "I build machine learning systems and stay with them past the metric: into the API, the phone, or the schedule that has to use the answer.";

export const metadata: Metadata = {
  metadataBase: new URL("https://portofolio-yumnahaya.vercel.app"),
  title,
  description,
  openGraph: { title, description, type: "website", url: "/" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f7fb",
};

// Runs before the first paint: sets the theme, and marks that the badge can be animated.
const boot = `(function(){var d=document.documentElement;d.dataset.js='1';try{var t=localStorage.getItem('theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Providers>
          <Nav />
          <main id="main">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
