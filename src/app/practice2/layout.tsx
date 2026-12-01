import { IBM_Plex_Mono, Noto_Sans_KR, Noto_Serif_KR } from 'next/font/google'
import localFont from 'next/font/local'

// Inter Tight는 프로젝트 안 파일(src/fonts, OFL)로 씁니다. Google이 주는 새 형식 폰트 주소(…/l/font?kit=…)를
// Next 16.1.6 Turbopack이 처리하지 못해 Vercel 빌드가 실패했기 때문입니다. 가변 폰트 하나에 300~800 굵기가 다 들어 있습니다.
const head = localFont({ src: '../../fonts/InterTight-latin-var.woff2', weight: '100 900', variable: '--p2-sans', display: 'swap' })
const sans = Noto_Sans_KR({ weight: ['300', '400', '500', '700', '900'], variable: '--font-tf-sans', display: 'swap', preload: false })
const serif = Noto_Serif_KR({ weight: ['400', '500'], variable: '--font-tf-serif', display: 'swap', preload: false })
const mono = IBM_Plex_Mono({ weight: ['400', '500'], subsets: ['latin'], variable: '--font-tf-mono', display: 'swap' })

export default function Practice2Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${head.variable} ${sans.variable} ${serif.variable} ${mono.variable}`}>{children}</div>
}
