import type { Metadata, Viewport } from "next";
import { Open_Sans, Poppins } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { siteConfig } from "@/lib/site";

// Template-style typography: heavy geometric headings, clean humanist body.
const displayFont = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const bodyFont = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-opensans",
  display: "swap",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://amazingstudios.dev"
).replace(/\/+$/, "");

const ogImage = {
  url: "/images/hero-accra.jpg",
  width: 1600,
  height: 900,
  alt: "Black Star Square in Accra, Ghana at dusk",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteConfig.name} | Web Design Company You Can Trust in Ghana`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} | Web Design Company You Can Trust in Ghana`,
    description: siteConfig.description,
    url: "/",
    locale: "en_GH",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | Web Design Company You Can Trust in Ghana`,
    description: siteConfig.description,
    images: [ogImage.url],
  },
};

export const viewport: Viewport = {
  themeColor: "#1e88e5",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable}`}
    >
      <body className="bg-white font-sans text-[#333333] antialiased">
        {children}
      </body>
    </html>
  );
}
