import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { BRAND_NAME, BRAND_URL } from "@/config/brand";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND_URL),
  title: {
    default: `${BRAND_NAME} — Turn Saved Beauty Videos Into Conflict-Checked Routines`,
    template: `%s · ${BRAND_NAME}`,
  },
  description:
    "Share any skincare, hair, or nail video from TikTok, Instagram Reels, or YouTube Shorts to Mirrie. Get an instant step-by-step routine checked against 60+ active rules and timed down to the second.",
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
    title: `${BRAND_NAME} — Peach Glaze 3D Beauty Routine Engine`,
    images: ["/og-peach-glaze.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#3A1045",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${instrumentSerif.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased selection:bg-[#E89382]/35 selection:text-[#FFF6F3]">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
