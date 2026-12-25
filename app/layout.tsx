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
  themeColor: "#faf6f3",
};

export const metadata: Metadata = {
  title: "BerryJob — Netherlands AI Job & Internship Assistant",
  description:
    "Discover Netherlands jobs and MBO-eligible internships, research companies automatically, tailor resumes and cover letters with BerryJob AI, and track every application.",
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
