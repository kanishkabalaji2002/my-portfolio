import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "Kanishka Balaji: Product Designer",
  description:
    "Portfolio of Kanishka Balaji, a Product Designer pursuing a Masters in Human Computer Interaction at the University of Washington.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${inter.variable}`}>
      <head>
        {/* General Sans: case study body font (same source as the case studies) */}
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Script
          src="https://w.soundcloud.com/player/api.js"
          strategy="beforeInteractive"
        />
        {children}
      </body>
    </html>
  );
}
