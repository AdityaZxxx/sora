import "./globals.css";

import type { Metadata, Viewport } from "next";

import { preload } from "react-dom";

import RootProvider from "@/components/providers/RootProvider";
import { Toaster } from "@/components/ui/sonner";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sora",
    template: "%s | Sora",
  },
  description:
    "A free shared finance app for couples and wallets: one ledger, budgets, and goals.",
  keywords: [
    "shared finances",
    "couple budget",
    "wallet budget",
    "expense tracker",
    "saving goals",
  ],
  creator: "Aditya Rahmad",
  authors: [{ name: "Aditya Rahmad", url: "https://instagram.com/adxxya30" }],

  openGraph: {
    type: "website",
    url: siteUrl,
    title: "Sora",
    description: "Take control of your finances with Sora.",
    siteName: "Sora",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sora - Your Personal Finance Companion",
    description: "Track expenses, manage income, and reach your saving goals.",
    creator: "@adxxya30",
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/icon1.png",
    apple: "/apple-icon.png",
  },

  manifest: "/manifest.json",
  appleWebApp: {
    title: "Sora",
    statusBarStyle: "default",
    capable: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  colorScheme: "light dark",
  themeColor: "#0E0F10",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  preload("/fonts/geist-latin.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
    fetchPriority: "high",
  });

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="mx-auto max-w-7xl antialiased">
        <Toaster
          richColors
          position="bottom-right"
          offset={{
            bottom: "calc(2rem + env(safe-area-inset-bottom, 0px))",
            right: "calc(2rem + env(safe-area-inset-right, 0px))",
          }}
          mobileOffset={{
            bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))",
            left: "calc(1rem + env(safe-area-inset-left, 0px))",
            right: "calc(1rem + env(safe-area-inset-right, 0px))",
          }}
        />
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
