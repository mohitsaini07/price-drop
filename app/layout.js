import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "PriceDrop - Find the Best Deals Instantly",
  description:
    "Paste any product link and instantly discover the lowest prices across all major retailers. Save money effortlessly with DealDrop.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased ${inter.className}`}>
        {children} <Toaster richColors />
      </body>
    </html>
  );
}
