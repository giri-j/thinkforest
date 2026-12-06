import '@/fonts/google/noto-sans-kr.css'
import '@/fonts/google/noto-serif-kr.css'
import '@/fonts/google/ibm-plex-mono.css'
import '@/fonts/google/pinyon-script.css'

// Google 폰트는 프로젝트 안 사본(src/fonts/google/*.css + public/fonts)으로 씁니다. 빌드 때마다 Google에서 받아오다
// 시간 초과로 Vercel 빌드가 실패한 적이 있어서입니다. 클래스(.font-…)가 예전 next/font의 variable 자리입니다.

export default function PracticeLayout({ children }: { children: React.ReactNode }) {
  return <div className={'font-noto-sans-kr font-noto-serif-kr font-ibm-plex-mono font-pinyon-script'}>{children}</div>
}
