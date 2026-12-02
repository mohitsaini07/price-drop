import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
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
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased text-foreground">
        {children}
        <Toaster richColors theme="dark" position="bottom-right" />
      </body>
    </html>
  );
}
