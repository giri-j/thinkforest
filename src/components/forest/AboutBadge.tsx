'use client'

/* About 사진 자리 — 목걸이 사원증(Lanyard). 앞면은 기리 사진, 뒷면과 끈은 Nest Brands.
   three.js가 무거워서(약 600KB) 화면을 그릴 때 따로 받는다. 받는 동안에는 같은 자리에 사진을 그냥 보여 준다. */
import dynamic from 'next/dynamic'
import Image from 'next/image'
import f from './forest.module.css'

const Fallback = () => (
  <div className={f.badgeFallback}>
    <Image src="/about_img/giri_picture.jpeg" alt="" fill sizes="240px" />
  </div>
)

const Lanyard = dynamic(() => import('./Lanyard'), { ssr: false, loading: Fallback })

export default function AboutBadge() {
  return (
    <figure className={f.badge} role="img" aria-label="기획자 기리 사원증 — 앞면은 사진, 뒷면은 Nest Brands 로고">
      <Lanyard
        frontImage="/about_img/giri_picture.jpeg"
        backImage="/about_img/nest-card-back.png"
        strapImage="/about_img/nest-strap.png"
        strapColor="#111111"
        cardColor="#ffffff"
        finish="glossy"
        metal="silver"
        size={0.55}
        strapLength={0.7}
      />
    </figure>
  )
}
