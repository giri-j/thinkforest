import type { Metadata } from "next";
import localFont from "next/font/local";
import VanSchneiderSite from "@/components/vanschneider/VanSchneiderSite";
import { site, hero } from "@/content/forest-content";

// Inter Tight는 프로젝트 안 파일(src/fonts, OFL)로 씁니다. Google이 주는 새 형식 폰트 주소(…/l/font?kit=…)를
// Next 16.1.6 Turbopack이 처리하지 못해 Vercel 빌드가 실패했기 때문입니다. 가변 폰트 하나에 300~800 굵기가 다 들어 있습니다.
const sans = localFont({
  src: "../../fonts/InterTight-latin-var.woff2",
  weight: "100 900",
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
