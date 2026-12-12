'use client'

/* About — 소개 양식: 큰 소개 문장 → 경력 서술 + 사진 → 경력 표 → 숫자 → 한 줄 선언 → 하는 일 →
   일하는 방식 → 걸어온 길(프로젝트 목록) → 연락. 원고는 app/about/aboutData.ts. */

import { useRef } from 'react'
import Link from 'next/link'
import {
  heroCopy, intro, narrative, experienceTitle, experience, stats, pull, pullKeep, services,
  beliefStatement, principles, featuredCases, otherProjects, ctaCopy, COMPANIES, type CompanyKey,
} from '@/app/about/aboutData'
import d from '@/components/blog/desk/desk.module.css'
import { useReveal } from './useReveal'
import f from './forest.module.css'
import MagneticLink from './MagneticLink'
import SlotNumber from './SlotNumber'
import ReadAlong from './ReadAlong'
import GiriMark from './GiriMark'
import CircleLink from './CircleLink'
import AboutBadge from './AboutBadge'

/* 자석 버튼의 화살표 — 글자색(currentColor)을 따라 금색 ↔ 검정으로 바뀐다 */
const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
)

/* 프로젝트 목록 한 줄 — 대표 프로젝트와 그 외를 같은 표에 싣고, 순번(rank)대로 세운다 */
const WORK = [
  ...featuredCases.map((c) => ({ title: c.title, company: c.company, rank: c.rank, org: c.org, tag: c.tag, note: c.metric, href: c.href })),
  ...otherProjects.map((p) => ({ title: p.title, company: p.company, rank: p.rank, org: p.org, tag: p.tag, note: p.metric ?? '', href: p.href })),
].sort((a, b) => a.rank - b.rank) // 순번(rank) 순 — 대략 최신이 위로

/* 회사 로고 — 가로로 긴 로고와 짧은 로고가 비슷한 무게로 보이게 넓이(가로×세로)를 맞춘다 */
const CompanyLogo = ({ k }: { k: CompanyKey }) => {
  const c = COMPANIES[k]
  const h = 44 / Math.sqrt(c.ratio)
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={f.rowLogo} src={c.logo} alt={c.name} title={c.name} width={Math.round(h * c.ratio)} height={Math.round(h)} loading="lazy" />
}

export default function AboutForest() {
  const rootRef = useRef<HTMLDivElement>(null)
  useReveal(rootRef)

  return (
    <div ref={rootRef} className={f.page}>
      {/* 큰 소개 문장 */}
      <section className={f.intro}>
        <h1 className={f.statement} data-rv style={{ ['--d' as string]: 1 }}>
          <ReadAlong text={intro.first} /><br /><span>{intro.second}</span>
        </h1>
      </section>

      {/* 경력 서술 + 사진 */}
      <section className={`${f.sec} ${f.bio}`}>
        <div className={f.prose}>
          {narrative.map((p, i) => <p key={i} data-rv style={{ ['--d' as string]: i }}>{p}</p>)}
          <p className={`${d.mono} ${f.byline}`} data-rv>{heroCopy.name} · {heroCopy.role}</p>
        </div>
        {/* 사진 자리 — 목걸이 사원증. 카드를 잡아 끌거나 돌려 볼 수 있다 */}
        <div data-rv style={{ ['--d' as string]: 1 }}>
          <AboutBadge />
        </div>
      </section>

      {/* 경력 표 */}
      <section className={f.sec}>
        <h2 className={f.label} data-rv>{experienceTitle}</h2>
        <ul className={f.rows}>
          {experience.map((e, i) => (
            <li key={e.period} className={f.row} data-rv style={{ ['--d' as string]: i }}>
              <span className={`${d.mono} ${f.rowPeriod}`}>{e.period}</span>
              <strong>{e.org}</strong>
              <span className={f.rowType}>/ {e.type}</span>
              <span className={f.rowRole}>{e.role}</span>
            </li>
          ))}
        </ul>
        <p className={f.portfolioRow} data-rv>
          <MagneticLink href="/portfolio" className={`${f.pill} ${f.pillHint}`}>포트폴리오 보러가기 <ArrowIcon /></MagneticLink>
        </p>
      </section>

      {/* 숫자 */}
      <section className={f.sec}>
        <dl className={f.stats}>
          {stats.map((s, i) => (
            <div key={s.label} className={s.value.length > 7 ? `${f.stat} ${f.statLong}` : f.stat} data-rv style={{ ['--d' as string]: i }}>
              <dt>{s.label}</dt>
              <dd><SlotNumber value={s.value} />{s.unit && <small>{s.unit}</small>}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 한 줄 선언 + 하는 일 */}
      <section className={f.sec}>
        <p className={f.statement} data-rv>
          {pull.split(new RegExp(`(${pullKeep.join('|')})`)).map((part, i) =>
            part === '숫자로 증명하는 것' ? <ReadAlong key={i} text={part} delay={0.3} /> // 맨 위 소개 문장과 같은 따라 읽기 강조
              : pullKeep.includes(part) ? part : part && <span key={i}>{part}</span>,
          )}
        </p>
        <div className={f.services}>
          {services.map((g, i) => (
            <div key={g.title} data-rv style={{ ['--d' as string]: i }}>
              <h3 className={d.mono}>{g.title}</h3>
              <ul>{g.items.map((it) => <li key={it}>{it}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      {/* 일하는 방식 */}
      <section className={`${f.sec} ${f.bio}`}>
        <p className={`${f.statement} ${f.statementSm}`} data-rv>{beliefStatement}</p>
        <div className={f.prose}>
          {principles.map((p, i) => (
            <div key={p.no} className={f.prin} data-rv style={{ ['--d' as string]: i }}>
              <h3><span className={`${d.mono} ${d.gold}`}>{p.no}</span>{p.title}</h3>
              <p>{p.body}</p>
              <p className={`${d.mono} ${f.proof}`}>{p.proof}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 걸어온 길 — 프로젝트 목록 */}
      <section className={f.sec}>
        <h2 className={f.label} data-rv>걸어온 길, 프로젝트 {WORK.length}개.</h2>
        <ul className={f.rows}>
          {WORK.map((w, i) => {
            const inner = (
              <>
                <span className={`${d.mono} ${f.rowPeriod}`}>{String(i + 1).padStart(2, '0')}</span>
                <strong>{w.title}</strong>
                <span className={f.rowType}>/ {w.tag}</span>
                <span className={f.rowRole}>{w.note || w.org}{w.href && <em className={d.gold}> ↗</em>}</span>
                <CompanyLogo k={w.company} />
              </>
            )
            return w.href
              ? <li key={w.title} data-rv><Link href={w.href} className={`${f.row} ${f.rowWork} ${f.rowLink}`}>{inner}</Link></li>
              : <li key={w.title} className={`${f.row} ${f.rowWork}`} data-rv>{inner}</li>
          })}
        </ul>
        <p className={f.portfolioRow} data-rv>
          <MagneticLink href="/portfolio" className={`${f.pill} ${f.pillHint}`}>포트폴리오 보러가기 <ArrowIcon /></MagneticLink>
          <span className={`${d.mono} ${f.portfolioNote}`}>해본 일 전부를 영상·화면과 함께 모았습니다</span>
        </p>
      </section>

      {/* 연락 */}
      <section className={`${f.cta} ${f.ctaCrop}`}>
        <div className={f.ctaText}>
          <p className={d.eyebrow} data-rv>{ctaCopy.eyebrow}</p>
          <p className={f.ctaTitle} data-rv style={{ ['--d' as string]: 1 }}>
            {ctaCopy.titleLines[0]}<br /><span>{ctaCopy.titleLines[1]}</span>
          </p>
          <p className={f.ctaBody} data-rv style={{ ['--d' as string]: 2 }}>{ctaCopy.body}</p>
          {/* 자석 버튼 — 등장 효과(data-rv)의 transform과 겹치지 않게 등장은 감싼 p가 맡는다 */}
          <p className={f.ctaBtnRow} data-rv style={{ ['--d' as string]: 3 }}>
            <CircleLink href="/contact" label={ctaCopy.button} />
          </p>
        </div>
        <GiriMark cropped />
      </section>
    </div>
  )
}
