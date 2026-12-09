import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://pricedropnotify.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PriceDrop — Real-Time Price Intelligence & Drop Alerts",
    template: "%s | PriceDrop",
  },
  description:
    "Monitor product prices across supported e-commerce retailers, inspect verified price history, and get instant target-price alerts.",
  openGraph: {
    title: "PriceDrop — Real-Time Price Intelligence & Drop Alerts",
    description:
      "Monitor product prices across supported e-commerce retailers, inspect verified price history, and get instant target-price alerts.",
    type: "website",
    siteName: "PriceDrop",
  },
  twitter: {
    card: "summary_large_image",
    title: "PriceDrop — Real-Time Price Intelligence & Drop Alerts",
    description:
      "Monitor product prices across supported e-commerce retailers, inspect verified price history, and get instant target-price alerts.",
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
      className={`dark ${ibmPlexSans.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-background font-ibm antialiased text-foreground">
        {children}
        <Toaster richColors theme="dark" position="bottom-right" />
      </body>
    </html>
  );
}
