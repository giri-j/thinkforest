/* 페이지 맨 아래 CTA 오른쪽 장식 — 빛줄기(SideRays)와, 귤·바다 사진으로 채운 큰 이름 GIRI.
   About과 Portfolio의 CTA(.cta 칸) 안에 넣는다. 스타일은 forest.module.css의 .ctaRays / .ctaMark */
import SideRays from './SideRays'
import f from './forest.module.css'

export default function GiriMark() {
  return (
    <>
      {/* 오른쪽 위에서 비스듬히 내려오는 빛줄기 — GIRI 뒤에 깔린다. 귤(주황)과 바다(하늘색) 두 빛을 섞는다 */}
      <div className={f.ctaRays} aria-hidden="true">
        <SideRays origin="top-right" rayColor1="#FFC46B" rayColor2="#96c8ff" blend={0.55} intensity={2.2} speed={2} />
      </div>
      {/* 큰 이름 — 글자 안을 귤·바다 사진이 채우고, 사진이 천천히 흘러간다 */}
      <p className={f.ctaMark} data-rv style={{ ['--d' as string]: 2 }} aria-hidden="true">GIRI</p>
    </>
  )
}
