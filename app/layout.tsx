
import type { Metadata, Viewport } from "next";
import {
  Space_Grotesk,
  Inter,
  Space_Mono,
} from "next/font/google";

import Script from "next/script";

import ServiceWorker from "@/components/pwa/ServiceWorker";
import { SITE_URL } from "@/lib/site";
import { CAPTURE_SCRIPT } from "@/components/pwa/installPrompt";

import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  // Base for every absolute URL: canonical, preview image, sitemap links.
  metadataBase: new URL(SITE_URL),
  title: "Melbin Mathew | Web Developer & SEO Specialist",
  description:
    "Freelance web developer and SEO specialist building fast, search-friendly websites and apps for businesses in the USA, Canada, UAE and worldwide.",
  applicationName: "Melbin Mathew",
  // Installed on an iPhone: full screen, dark status bar over the universe.
  appleWebApp: {
    capable: true,
    title: "Melbin",
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#071426",
  // Lets the dock use the safe-area insets on notched phones.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} ${spaceMono.variable}`}
      >
        {/* Catches the browser's one-time install offer before React loads,
            for the Install button in the dock */}
        <Script id="install-prompt-capture" strategy="beforeInteractive">
          {CAPTURE_SCRIPT}
        </Script>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
