import type { Metadata, Viewport } from "next";
import { Fraunces, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { BRAND_NAME, BRAND_URL } from "@/config/brand";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hanken-grotesk",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_URL),
  title: {
    default: `${BRAND_NAME} — Calm, Conflict-Checked Beauty Routines for iOS`,
    template: `%s · ${BRAND_NAME}`,
  },
  description:
    "Turn saved skincare, hair, and nail videos from TikTok, Instagram Reels, or YouTube Shorts into calm, conflict-checked routines timed down to the second.",
  openGraph: {
    title: `${BRAND_NAME} — Calm, Conflict-Checked Beauty Routines for iOS`,
    description:
      "Turn saved skincare, hair, and nail videos into calm, clash-free routines with Dynamic Island timers.",
    url: BRAND_URL,
    siteName: BRAND_NAME,
    images: [{ url: "/og-peach-glaze.png", width: 1200, height: 630, alt: `${BRAND_NAME} Beauty Routine Studio` }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_NAME} — Calm, Conflict-Checked Beauty Routines`,
    images: ["/og-peach-glaze.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F7FA",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${hankenGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body className="antialiased selection:bg-[#EBE9FB] selection:text-[#18181D]">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
