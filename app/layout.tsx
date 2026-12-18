import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { monoFont } from "@/lib/fonts";
import { ModeProvider } from "@/components/ModeContext";
import RoleDialog from "@/components/RoleDialog";
import AskWidget from "@/components/AskWidget";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "Kanishka Balaji: Product Designer",
  description:
    "Portfolio of Kanishka Balaji, an early-career Product Designer who designs and builds AI products, and a University of Washington HCI + Design graduate.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${monoFont.variable}`}>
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
        <ModeProvider>
          {children}
          <RoleDialog />
          <AskWidget />
        </ModeProvider>
      </body>
    </html>
  );
}
