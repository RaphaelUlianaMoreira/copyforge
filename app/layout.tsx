import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CopyForge — AI E-commerce Copy Generator",
  description:
    "Generate high-converting product descriptions, SEO meta and social captions in seconds, powered by free AI models. Built by Raphael Moreira.",
  openGraph: {
    title: "CopyForge — AI E-commerce Copy Generator",
    description:
      "Generate product descriptions, SEO meta and social captions in seconds with AI.",
    type: "website",
  },
  metadataBase: new URL("https://copyforge.vercel.app"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
