import type { Metadata } from "next";
import { Noto_Sans_JP, Roboto } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "My Notion Blog",
    template: "%s | My Notion Blog",
  },
  description: "Next.jsとNotionで作ったブログです。",
  openGraph: {
    title: "My Notion Blog",
    description: "Next.jsとNotionで作ったブログです。",
    url: SITE_URL,
    siteName: "My Notion Blog",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "My Notion Blog",
    description: "Next.jsとNotionで作ったブログです。",
  },
  alternates: {
    canonical: "./",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${roboto.variable} ${notoSansJP.variable}`}>
      <body className="site-body">
        <Header />
        <div className="site-main">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
