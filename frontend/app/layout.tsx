import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { ApolloWrapper } from "./ApolloWrapper";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ 
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins"
});

export const metadata: Metadata = {
  title: "Time-Fit TV - Find Shows That Fit Your Schedule",
  description: "Discover TV shows based on your available time. Get personalized recommendations for shows you can watch right now.",
  keywords: ["TV shows", "recommendations", "time-based", "streaming", "entertainment"],
  openGraph: {
    title: "Time-Fit TV - Find Shows That Fit Your Schedule",
    description: "Discover TV shows based on your available time",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${poppins.variable} font-sans bg-cream antialiased`}>
        <ApolloWrapper>{children}</ApolloWrapper>
      </body>
    </html>
  );
}
