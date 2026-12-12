/* 둥근 화살표 버튼 — 금색 원 안에 대각선 화살표, 원 바깥을 버튼 이름이 둥글게 감싸고 천천히 돈다.
   About('경력기술서 요청하기')과 Portfolio('Contact') 맨 아래에서 쓴다. 스타일은 forest.module.css의 .circleBtn
   repeat: 이름을 원 한 바퀴에 몇 번 두를지 (짧은 이름일수록 많이) */
import { useId } from 'react'
import MagneticLink from './MagneticLink'
import f from './forest.module.css'

export default function CircleLink({ href, label, repeat = 3 }: { href: string; label: string; repeat?: number }) {
  const ring = `ring-${useId().replace(/:/g, '')}`
  return (
    <MagneticLink href={href} className={f.circleBtn}>
      <span className="sr-only">{label}</span>
      <svg className={f.circleRing} viewBox="0 0 180 180" aria-hidden="true">
        <defs>
          <path id={ring} d="M90 90m-77 0a77 77 0 1 1 154 0a77 77 0 1 1 -154 0" />
        </defs>
        <text textLength="483" lengthAdjust="spacing">
          {/* 공백이 지워지지 않게 고정 간격( ) */}
          <textPath href={`#${ring}`}>{Array(repeat).fill(`${label}  ·  `).join('')}</textPath>
        </text>
      </svg>
      <span className={f.circleDot}>
        <svg className={f.circleArrow} width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true">
          <path d="M6 18L18 6M9 6h9v9" />
        </svg>
      </span>
    </MagneticLink>
  )
}
