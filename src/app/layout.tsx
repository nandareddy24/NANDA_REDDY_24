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
  const baseStr =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (content.features.customDomain?.startsWith("http")
      ? content.features.customDomain
      : "http://localhost:3000");

  return {
    metadataBase: new URL(baseStr),
    title: content.seo.siteTitle,
    description: content.seo.siteDescription,
    icons: {
      icon: [
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      shortcut: "/icon.svg",
    },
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
      <body className="min-h-full flex flex-col selection:bg-[#22D3EE] selection:text-[#04101B]">
        {children}
      </body>
    </html>
  );
}
