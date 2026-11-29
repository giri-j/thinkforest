import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import localFont from "next/font/local";
import VanSchneiderSite from "@/components/vanschneider/VanSchneiderSite";
import { site, hero } from "@/content/forest-content";

const sans = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--vs-sans",
  display: "swap",
});

// JetBrains Mono는 프로젝트 안 파일로 씁니다(OFL 라이선스).
// Vercel 빌드 서버에서 Google이 주는 새 형식 폰트 주소(…/l/font?kit=…&skey=…)를
// Next 16.1.6 Turbopack이 처리하지 못해 빌드가 실패했기 때문입니다.
const mono = localFont({
  src: "./fonts/JetBrainsMono-latin.woff2",
  weight: "400 500",
  variable: "--vs-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${site.brandKo} | ${site.brand}`,
  description: hero.subtitleKo,
};

export default function Page() {
  return (
    <div className={`${sans.variable} ${mono.variable}`}>
      <VanSchneiderSite />
    </div>
  );
}
