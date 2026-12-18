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
    default: `${BRAND_NAME} — Conflict-Checked Beauty Routines for iOS`,
    template: `%s · ${BRAND_NAME}`,
  },
  description:
    "Share any skincare, hair, or nail video from TikTok, Instagram Reels, or YouTube Shorts to Mirrie. Get a step-by-step routine checked against 60+ active rules and timed down to the second.",
  openGraph: {
    title: `${BRAND_NAME} — Sculptural Beauty Routines for iOS`,
    description:
      "Turn saved skincare, hair, and nail videos into conflict-checked, playable routines with Dynamic Island timers.",
    url: BRAND_URL,
    siteName: BRAND_NAME,
    images: [{ url: "/og-peach-glaze.png", width: 1200, height: 630, alt: `${BRAND_NAME} Peach Glaze 3D` }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_NAME} — Conflict-Checked Beauty Routines`,
    images: ["/og-peach-glaze.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#1B1013",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${fraunces.variable} ${hankenGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body className="antialiased selection:bg-[#E89382]/35 selection:text-[#FFF7F4]">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
