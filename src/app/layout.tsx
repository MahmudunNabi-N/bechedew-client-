import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AssistantWidget } from "@/components/assistant-widget";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com — Bangladesh's Trusted Pre-Owned Marketplace",
    template: "%s | Bechedaw.com",
  },
  description:
    "Buy and sell quality pre-owned electronics, furniture, vehicles, books and more in Bangladesh. Verified sellers, moderated listings, secure SSLCommerz payments and an AI shopping assistant.",
  keywords: ["Bangladesh marketplace", "buy sell pre-owned", "used phone Dhaka", "second hand furniture", "Bechedaw"],
  openGraph: {
    title: "Bechedaw.com — Trusted Pre-Owned Marketplace",
    description: "Verified sellers, moderated listings and secure payments for pre-owned products in Bangladesh.",
    type: "website",
    locale: "en_BD",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="font-sans">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <AssistantWidget />
        </Providers>
      </body>
    </html>
  );
}
