import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getPublishedContent } from "@/lib/cms";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedContent();
  return {
    title: content.seo.siteTitle,
    description: content.seo.siteDescription,
    keywords: [
      "Nandakumar Reddy",
      "Software Developer",
      "AI ML Engineer",
      "Cybersecurity",
      "Saveetha School of Engineering",
      "UPI Scam Analyzer",
      "Face Recognition PCA ANN",
      "Portfolio",
    ],
    openGraph: {
      title: content.seo.ogTitle,
      description: content.seo.ogDescription,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: content.seo.ogTitle,
      description: content.seo.ogDescription,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col selection:bg-[#B6F36B] selection:text-[#0B0D10]">
        {children}
      </body>
    </html>
  );
}
