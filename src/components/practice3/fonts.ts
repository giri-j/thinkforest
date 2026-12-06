import '@/fonts/google/noto-serif-kr.css'
import '@/fonts/google/ibm-plex-mono.css'
import localFont from 'next/font/local'

/* 홈(사과나무 시퀀스) · About · Contact · 블로그(Forest Desk)가 같이 쓰는 글꼴.
   기본 서체 --font-tf-sans(Pretendard Variable)는 globals.css의 :root에서 온다 — 여기서 덮어쓰지 않는다. */
// Inter Tight는 프로젝트 안 파일(src/fonts, OFL)로 씁니다. Google이 주는 새 형식 폰트 주소(…/l/font?kit=…)를
// Next 16.1.6 Turbopack이 처리하지 못해 Vercel 빌드가 실패했기 때문입니다. 가변 폰트 하나에 300~800 굵기가 다 들어 있습니다.
const head = localFont({ src: '../../fonts/InterTight-latin-var.woff2', weight: '100 900', variable: '--p2-sans', display: 'swap' })
// Google 폰트는 프로젝트 안 사본(src/fonts/google/*.css + public/fonts)으로 씁니다. 빌드 때마다 Google에서 받아오다
// 시간 초과로 Vercel 빌드가 실패한 적이 있어서입니다. 클래스(.font-…)가 예전 next/font의 variable 자리입니다.

export const forestFonts = `${head.variable} font-noto-serif-kr font-ibm-plex-mono`
