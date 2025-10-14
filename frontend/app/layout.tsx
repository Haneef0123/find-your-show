import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ApolloWrapper } from "./ApolloWrapper";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Find Your Show - Discover TV Shows That Match Your Schedule",
    template: "%s | Find Your Show",
  },
  description:
    "Find Your Show helps you discover the perfect TV series based on your available time. Get personalized TV show recommendations that fit your schedule. Stop endless browsing and start watching shows you'll love.",
  keywords: [
    "find tv shows",
    "tv show recommendations",
    "tv series finder",
    "time-based tv recommendations",
    "personalized tv shows",
    "what to watch",
    "streaming recommendations",
    "tv show discovery",
    "episode runtime",
    "binge-worthy shows",
    "quick watch shows",
    "genre-based recommendations",
  ],
  authors: [{ name: "Find Your Show" }],
  creator: "Find Your Show",
  publisher: "Find Your Show",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Find Your Show - Discover TV Shows That Match Your Schedule",
    description:
      "Stop endless browsing! Find Your Show recommends TV series based on your available time and preferences. Discover your next binge-worthy show in seconds.",
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Find Your Show",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Find Your Show - TV Show Discovery Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Find Your Show - Discover TV Shows That Match Your Schedule",
    description:
      "Get personalized TV show recommendations based on your available time. Find your next favorite show in seconds!",
    images: ["/og-image.png"],
    creator: "@findyourshow",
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
  verification: {
    google: "your-google-verification-code",
    // yandex: "your-yandex-verification-code",
    // bing: "your-bing-verification-code",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Find Your Show",
    description:
      "Discover TV shows based on your available time. Get personalized recommendations instantly.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${
          process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
        }/?time={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    publisher: {
      "@type": "Organization",
      name: "Find Your Show",
      logo: {
        "@type": "ImageObject",
        url: `${
          process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
        }/logo.png`,
      },
    },
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${inter.variable} font-sans bg-white antialiased`}>
        <ApolloWrapper>{children}</ApolloWrapper>
      </body>
    </html>
  );
}
