import type { Metadata } from "next";
import { Space_Grotesk, Manrope, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SunsetAtmosphere } from "@/components/layout/SunsetAtmosphere";
import { FxRateProvider } from "@/context/FxRateContext";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "StrataSurge | Atomic Access-Gate Escrow & Instant Settlement",
  description:
    "Cryptographic milestone escrow and sub-second USDC settlement protocol on Solana.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen font-sans text-[var(--ss-text-primary)] flex flex-col relative overflow-x-hidden">
        <SunsetAtmosphere />
        <ScrollReveal />
        <Providers>
          <FxRateProvider>
            <Navbar />
            <main className="relative z-10 flex-1">{children}</main>
            <Footer />
          </FxRateProvider>
        </Providers>
      </body>
    </html>
  );
}