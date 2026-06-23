import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://hirefly.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Hirefly — Your AI career platform",
    template: "%s · Hirefly",
  },
  description:
    "Import your details once. Generate tailored ATS-optimized resumes per job, publish an interactive portfolio, and deploy AI agents that find, rank, and prep applications for you.",
  openGraph: {
    title: "Hirefly — Your AI career platform",
    description:
      "Tailored resumes, a living portfolio, and an AI job-hunting team. Import once, use everywhere.",
    url: siteUrl,
    siteName: "Hirefly",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hirefly — Your AI career platform",
    description:
      "Tailored resumes, a living portfolio, and an AI job-hunting team.",
  },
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
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
