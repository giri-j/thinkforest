import type { Metadata, Viewport } from "next";
import { Gowun_Batang } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NavigationLoader from "@/components/NavigationLoader";
import { config } from "@/lib/config";

const gowunBatang = Gowun_Batang({
  weight: ["400", "700"],
  variable: "--font-gowun",
  display: "swap",
  preload: false,
});

const PRETENDARD_CSS =
  "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";
const OG_IMAGE ="/practice3/c/095.webp"; // 황금 숲의 도시 — 1280×720

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: { default: "기획의 숲 — Think Design Build", template: "%s" },
  description: "아이디어가 기획을 만나, 사업으로 자라납니다. 기획자 기리의 포트폴리오와 블로그.",
  icons: { icon: "/favicon.svg" },
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
  // 네이버 서치어드바이저 사이트 소유 확인
  verification: { other: { "naver-site-verification": "3963934db3bf08180816ad4e53646779fa8908f1" } },
  openGraph: {
    type: "website",
    siteName: "기획의 숲",
    locale: "ko_KR",
    images: [{ url: OG_IMAGE, width: 1280, height: 720, alt: "기획의 숲 — 황금 숲의 도시" }],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
};

export const viewport: Viewport = {
  themeColor: "#0b0f0c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={gowunBatang.variable} suppressHydrationWarning>
      <head>
        {/* 기본 서체: 글꼴 서버에 미리 연결해 두고, 쓰인 글자 묶음만 받는 Pretendard Variable */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href={PRETENDARD_CSS} />
      </head>
      <body>
        <Navbar />
        {children}
        <Footer />
        <NavigationLoader />
      </body>
    </html>
  );
}
