import { IBM_Plex_Mono, Noto_Serif_KR } from 'next/font/google'
import localFont from 'next/font/local'

/* 홈(사과나무 시퀀스) · About · Contact · 블로그(Forest Desk)가 같이 쓰는 글꼴.
   기본 서체 --font-tf-sans(Pretendard Variable)는 globals.css의 :root에서 온다 — 여기서 덮어쓰지 않는다. */
// Inter Tight는 프로젝트 안 파일(src/fonts, OFL)로 씁니다. Google이 주는 새 형식 폰트 주소(…/l/font?kit=…)를
// Next 16.1.6 Turbopack이 처리하지 못해 Vercel 빌드가 실패했기 때문입니다. 가변 폰트 하나에 300~800 굵기가 다 들어 있습니다.
const head = localFont({ src: '../../fonts/InterTight-latin-var.woff2', weight: '100 900', variable: '--p2-sans', display: 'swap' })
const serif = Noto_Serif_KR({ weight: ['400', '500'], variable: '--font-tf-serif', display: 'swap', preload: false })
const mono = IBM_Plex_Mono({ weight: ['400', '500'], subsets: ['latin'], variable: '--font-tf-mono', display: 'swap' })

export const forestFonts = `${head.variable} ${serif.variable} ${mono.variable}`
