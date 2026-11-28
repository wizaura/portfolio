
import type { Metadata } from "next";
import {
  Space_Grotesk,
  Inter,
  Space_Mono,
} from "next/font/google";

import "./globals.css";
import SmoothScrollProvider from "@/providers/SmoothScrollProvider";
import HeroNavigation from "@/components/hero/HeroNavigation";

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
  title: "Melbin Mathew | Full Stack Developer",
  description:
    "Exploring technology, engineering digital experiences, and building products for the future.",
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
        <SmoothScrollProvider>
          <div className="relative sm:min-h-screen bg-[#071426]">
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-0 bg-[#071426]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(7,20,38,0.34), rgba(7,20,38,0.58)), url('/images/universe.jpg')",
                backgroundPosition: "center",
                backgroundSize: "cover",
              }}
            />
            <HeroNavigation />
            <div className="relative z-10">{children}</div>
          </div>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
