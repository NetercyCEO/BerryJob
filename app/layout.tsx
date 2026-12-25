import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BerryJob — Netherlands AI Job & Internship Assistant",
  description:
    "Discover Netherlands jobs and MBO-eligible internships, research companies automatically, tailor resumes and cover letters with BerryJob AI, and track every application.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-background text-text-primary">
        {children}
      </body>
    </html>
  );
}
