import type { Metadata } from "next";
import { Kalam, Work_Sans } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import { socialCard } from "../lib/social-card";

// Kanban wall type: Kalam (hand-lettered) for headings only, Work Sans for everything you read and tap.
const hand = Kalam({ variable: "--font-tb-hand", subsets: ["latin"], weight: ["700"] });
const sans = Work_Sans({ variable: "--font-tb-sans", subsets: ["latin"] });

const SOCIAL_CARD = socialCard(String(SITE_URL));

// canonical and og:url are the normalised SITE_URL itself (not "/"), so with a base path they match the sitemap URL exactly.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: SITE_URL },
  title: "Todo Board | Bookchaowalit",
  description: "A local priority-aware todo board.",
  openGraph: { type: "website", url: SITE_URL, title: "Todo Board | Bookchaowalit", description: "A local priority-aware todo board.", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
};

// The font variables sit on <html>: the App shell tokens live on :root and read them from there (see globals.css).
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${hand.variable} ${sans.variable}`}><body>{children}</body></html>;
}
