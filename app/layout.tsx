import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import { ExperienceProvider } from "@/components/layout/ExperienceProvider";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf6f3" },
    { media: "(prefers-color-scheme: dark)", color: "#242528" },
  ],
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

const themeInitScript = `(function(){try{var t=localStorage.getItem("berryjob_theme");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}else{document.documentElement.classList.remove("dark");document.documentElement.style.colorScheme="light";}document.cookie="berryjob_theme="+(d?"dark":"light")+"; Path=/; Max-Age=31536000; SameSite=Lax";}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${cormorantGaramond.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-text-primary">
        <ExperienceProvider>{children}</ExperienceProvider>
      </body>
    </html>
  );
}
