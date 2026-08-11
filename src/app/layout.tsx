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
  metadataBase: new URL("https://www.parkdady.com"),
  title: {
    default: "parkdady — Smart Parking & Space Marketplace | Find & Book Parking Near You",
    template: "%s | parkdady",
  },
  description:
    "Search verified car & bike parking spaces near you or list your driveway, garage, or open lot to start earning daily income. Instant QR access & monthly rentals.",
  keywords: [
    "parkdady",
    "park dady",
    "park daddy",
    "car parking near me",
    "paid parking near me",
    "bike parking near me",
    "monthly paid car parking near me",
    "covered car parking near me",
    "host parking space",
    "rent driveway",
    "smart parking marketplace",
  ],
  authors: [{ name: "parkdady Team", url: "https://www.parkdady.com" }],
  creator: "parkdady",
  publisher: "parkdady",
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
  alternates: {
    canonical: "https://www.parkdady.com",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.parkdady.com",
    title: "parkdady — Smart Parking & Space Marketplace",
    description:
      "Find & book verified car and bike parking spots near you or monetize your empty garage and driveway.",
    siteName: "parkdady",
    images: [
      {
        url: "/logo.svg",
        width: 500,
        height: 500,
        alt: "parkdady app logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "parkdady — Smart Parking & Space Marketplace",
    description: "Search verified parking spaces near you or list your space to earn daily.",
    images: ["/logo.svg"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "parkdady",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#ffd51a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

// Organization & WebSite JSON-LD Schema for Brand Entity Recognition on Google
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.parkdady.com/#organization",
      name: "parkdady",
      alternateName: ["park dady", "park daddy", "ParkDady", "parkdady.com"],
      url: "https://www.parkdady.com",
      logo: "https://www.parkdady.com/logo.svg",
      description:
        "parkdady is a smart parking & space marketplace connecting drivers with verified parking spaces and space hosts.",
      sameAs: [
        "https://twitter.com/parkdady",
        "https://www.instagram.com/parkdady",
        "https://www.facebook.com/parkdady",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+91-800-000-0000",
        contactType: "customer support",
        availableLanguage: ["English", "Kannada", "Hindi"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://www.parkdady.com/#website",
      url: "https://www.parkdady.com",
      name: "parkdady",
      alternateName: ["park dady", "park daddy"],
      publisher: {
        "@id": "https://www.parkdady.com/#organization",
      },
      potentialAction: {
        "@type": "SearchAction",
        target: "https://www.parkdady.com/parking-near-me?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${notoSans.variable} ${inter.variable} ${geistMono.variable} antialiased`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning className="bg-[#FFFDF6] text-zinc-950 min-h-screen flex flex-col font-[var(--font-noto-sans),Inter,sans-serif] selection:bg-yellow-400 selection:text-zinc-950">
        <div suppressHydrationWarning className="contents">
          <PwaProvider>{children}</PwaProvider>
        </div>
      </body>
    </html>
  );
}
