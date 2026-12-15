'use client'

/* 사이트 공용 '맨 위로' 버튼 — 홈 엔딩 서명 줄의 금색 원형 화살표.
   마우스를 올리면 금색이 원 가운데서 차오르고, 금색 화살표가 위로 빠지며 어두운 화살표가 아래에서 올라온다 (transform만) */

import s from './ToTopButton.module.css'

export default function ToTopButton({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      className={`${s.toTop} ${className}`}
      aria-label="맨 위로"
      onClick={() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
      }}
    >
      <span className={s.fill} aria-hidden="true" />
      <span className={s.icon} aria-hidden="true">
        {[s.a, s.b].map((c) => (
          <svg key={c} className={c} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 16.5V3.75" />
            <path d="M4.75 9 10 3.75 15.25 9" />
          </svg>
        ))}
      </span>
    </button>
  )
}
