import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileActionBar } from "@/components/MobileActionBar";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SALON_INFO } from "@/lib/constants";
import { getPublicSiteData } from "@/lib/public-data";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: `${SALON_INFO.fullName} | Vijayawada`,
    template: `%s | ${SALON_INFO.fullName}`,
  },
  description:
    "Hair Chemistry – Unisex Family Salon near Benz Circle, Vijayawada. Precision haircuts, beard shaping, hair design, smoothing, straightening, and occasion hairstyling.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SALON_INFO.fullName,
    title: `${SALON_INFO.fullName} | Benz Circle, Vijayawada`,
    description:
      "Unisex family hair salon near Benz Circle, Vijayawada. Book an appointment or enquire on WhatsApp.",
    images: [
      {
        url: "/media/photos/hero-mens-styling.webp",
        width: 1080,
        height: 1440,
        alt: `${SALON_INFO.fullName} in Benz Circle, Vijayawada`,
      },
    ],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { stylists, settings } = await getPublicSiteData();
  const showStylists = stylists.length > 0;
  const phoneHref = `tel:+${settings.whatsappNumber.replace(/\D/g, "")}`;

  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <body className="flex min-h-screen flex-col bg-cream text-ink antialiased selection:bg-gold/35 selection:text-ink">
        <SiteHeader
          showStylists={showStylists}
          phoneDisplay={settings.phoneDisplay}
          phoneHref={phoneHref}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter
          showStylists={showStylists}
          phoneDisplay={settings.phoneDisplay}
          phoneHref={phoneHref}
          whatsappNumber={settings.whatsappNumber}
          hours={settings.hours}
          instagramEnabled={settings.instagramEnabled}
          instagramHandle={settings.instagramHandle}
        />
        <MobileActionBar
          phoneHref={phoneHref}
          whatsappNumber={settings.whatsappNumber}
        />
        <FloatingWhatsApp whatsappNumber={settings.whatsappNumber} />
      </body>
    </html>
  );
}
