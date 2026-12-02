import type { Metadata } from "next";
import { Bebas_Neue, IBM_Plex_Sans, Inter, JetBrains_Mono, Playwrite_AU_SA } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: "400", 
  variable: "--font-bebas",
  display: "swap",
});

const playwriteAustralia = Playwrite_AU_SA({
  weight: ["300", "400"],
  variable: "--font-playwrite",
  display: "swap",
})

export const metadata: Metadata = {
  title: "PriceDrop — Real-Time Price Intelligence & Drop Alerts",
  description:
    "Monitor product prices across supported e-commerce retailers, inspect verified price history, and get instant target-price alerts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${jetbrainsMono.variable} ${ibmPlexSans.variable} ${bebasNeue.variable} ${playwriteAustralia.variable}`}
    >
      <body className="min-h-screen bg-background antialiased text-foreground font-ibm">
        {children}
        <Toaster richColors theme="dark" position="bottom-right" />
      </body>
    </html>
  );
}
