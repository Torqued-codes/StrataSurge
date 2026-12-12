import type { Metadata } from "next";
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SunsetAtmosphere } from "@/components/layout/SunsetAtmosphere";
import { FxRateProvider } from "@/context/FxRateContext";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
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
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen text-[var(--ss-text-primary)] flex flex-col relative overflow-x-hidden">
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
