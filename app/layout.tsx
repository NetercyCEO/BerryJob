import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import { ExperienceProvider } from "@/components/layout/ExperienceProvider";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f6f9fd",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://berryjob.vercel.app",
  ),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  title: "BerryJob",
  description: "Find your next Dutch role, effortlessly.",
  openGraph: {
    title: "BerryJob",
    description: "Find your next Dutch role, effortlessly.",
    url: "https://berryjob.vercel.app/",
    siteName: "BerryJob",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.jpg",
        secureUrl: "https://berryjob.vercel.app/og-image.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "BerryJob — 3D red berry mark",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BerryJob",
    description: "Find your next Dutch role, effortlessly.",
    images: [
      {
        url: "/og-image.jpg",
        alt: "BerryJob — 3D red berry mark",
      },
    ],
  },
  manifest: "/manifest.webmanifest",
  applicationName: "BerryJob",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BerryJob",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${cormorantGaramond.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-text-primary">
        <ExperienceProvider>{children}</ExperienceProvider>
      </body>
    </html>
  );
}
