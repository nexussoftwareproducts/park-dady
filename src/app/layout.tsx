import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono, Noto_Sans } from "next/font/google";
import "./globals.css";
import { PwaProvider } from "@/pwa/pwaContext";

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "parkdady — smart parking & space marketplace",
  description: "Find, reserve & monetize parking spaces. Minimalist Progressive Web App.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "parkdady",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${notoSans.variable} ${inter.variable} ${geistMono.variable} antialiased`}>
      <body suppressHydrationWarning className="bg-white text-zinc-950 min-h-screen flex flex-col font-[var(--font-noto-sans),Inter,sans-serif] selection:bg-zinc-900 selection:text-white">
        <div suppressHydrationWarning className="contents">
          <PwaProvider>{children}</PwaProvider>
        </div>
      </body>
    </html>
  );
}
