'use client'

/* 배경 조명(전시장 조명) — 천장에 매달린 전등의 줄을 당겨 가장자리 배경만 밝게/어둡게 바꾼다.
   · 손잡이를 아래·옆·대각선 어느 쪽으로든 35px 넘게 당겼다 놓거나, 그냥 누르거나, Enter/Space로 켜고 끈다.
   · 상태는 <html data-light>에 있고(색은 globals.css), 선택은 localStorage 'tf-light'에 남긴다.
   · 1280px 미만에서는 CSS(PullCordLamp.module.css)가 숨긴다. */

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import s from './PullCordLamp.module.css'

const KEY = 'tf-light'
const HINT_KEY = 'tf-light-hint' // 힌트 모션을 이미 본 사람
const COLOR_ON = '#a9ac9f'
const COLOR_OFF = '#0b0f0c'
const WIDE = '(min-width: 1280px)'
const CALM = '(prefers-reduced-motion: reduce)'

const MAX_PULL = 70    // 최대로 당겨지는 길이
const TOGGLE_PULL = 35 // 이보다 더 당겼다 놓으면 켜고 끈다
const MAX_LIFT = 30    // 위로는 이만큼만 (전등갓을 뚫고 올라가지 않게)
const CORD_X = 46, CORD_TOP = 84, CORD_END = 148
const CORD_LEN = CORD_END - CORD_TOP

/* 가장자리 여백이 없는 페이지 — 전등을 달지 않는다 */
const NO_GUTTER = ['/wedding', '/admin', '/vanschneider', '/practice', '/practice3']
const hasGutter = (path: string) => !NO_GUTTER.some((p) => path === p || path.startsWith(p + '/'))

/* <html data-light>를 상태로 읽는다 */
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
const isLit = () => document.documentElement.dataset.light !== 'off'

const read = (key: string) => { try { return localStorage.getItem(key) } catch { return null } }
const save = (key: string, value: string) => { try { localStorage.setItem(key, value) } catch { /* 저장이 막힌 브라우저 */ } }

function toggleLight() {
  const next = isLit() ? 'off' : 'on'
  document.documentElement.dataset.light = next
  save(KEY, next)
  const color = next === 'on' ? COLOR_ON : COLOR_OFF
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', color))
  listeners.forEach((fn) => fn())
}

export default function PullCordLamp() {
  const pathname = usePathname()
  return hasGutter(pathname) ? <Lamp /> : null
}

function Lamp() {
  const lit = useSyncExternalStore(subscribe, isLit, () => true)
  const cordRef = useRef<SVGPathElement>(null)
  const handleRef = useRef<HTMLButtonElement>(null)

  /* 줄의 움직임 — x·y: 제자리에서 벗어난 거리. target은 세로 스프링이 돌아갈 길이 */
  const sim = useRef({ y: 0, vy: 0, x: 0, vx: 0, target: 0, raf: 0, last: 0, timer: 0 })
  const drag = useRef({ id: -1, startX: 0, startY: 0, minX: 0, moved: false })
  const skipClick = useRef(false)

  function draw() {
    const { x, y } = sim.current
    const slack = Math.max(0, CORD_LEN - Math.hypot(x, CORD_LEN + y)) * 0.6 // 줄이 남으면 휘어서 늘어진다
    cordRef.current?.setAttribute('d', `M${CORD_X} ${CORD_TOP} Q${CORD_X + x / 2 + slack} ${(CORD_TOP + CORD_END + y) / 2 + slack * 0.5} ${CORD_X + x} ${CORD_END + y}`)
    // 손잡이는 줄이 뻗은 방향으로 기운다
    const tilt = -Math.atan2(x, CORD_LEN + y)
    if (handleRef.current) handleRef.current.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${tilt.toFixed(3)}rad)`
  }

  function stop() {
    cancelAnimationFrame(sim.current.raf)
    clearTimeout(sim.current.timer)
    sim.current.raf = 0
  }

  function rest() {
    stop()
    Object.assign(sim.current, { y: 0, vy: 0, x: 0, vx: 0, target: 0 })
    draw()
  }

  /* 감쇠 스프링 — 다 멈추면 스스로 꺼진다 */
  function spring() {
    if (sim.current.raf) return
    sim.current.last = performance.now()
    const tick = (now: number) => {
      const m = sim.current
      const dt = Math.max(0, Math.min((now - m.last) / 1000, 1 / 30)) / 4
      m.last = now
      for (let i = 0; i < 4; i++) {
        m.vy += (-320 * (m.y - m.target) - 11 * m.vy) * dt
        m.y += m.vy * dt
        m.vx += (-110 * m.x - 7 * m.vx) * dt
        m.x += m.vx * dt
      }
      draw()
      const still = m.target === 0 && Math.abs(m.y) < 0.1 && Math.abs(m.vy) < 1 && Math.abs(m.x) < 0.1 && Math.abs(m.vx) < 1
      if (still) rest()
      else m.raf = requestAnimationFrame(tick)
    }
    sim.current.raf = requestAnimationFrame(tick)
  }

  /* 줄이 스스로 당겨졌다 놓이는 모션 (클릭 · 키보드 · 힌트) */
  function tug(length: number, sway: number) {
    if (window.matchMedia(CALM).matches) return
    clearTimeout(sim.current.timer)
    sim.current.target = length
    sim.current.vx += sway
    spring()
    sim.current.timer = window.setTimeout(() => { sim.current.target = 0 }, 130)
  }

  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || drag.current.id !== -1) return
    skipClick.current = false
    stop()
    e.currentTarget.setPointerCapture(e.pointerId)
    Object.assign(sim.current, { vy: 0, vx: 0, target: 0 })
    // 왼쪽으로는 콘텐츠 앞에서 멈춘다 (줄에서 콘텐츠까지의 거리 − 기울어진 손잡이 폭). 그래도 켜고 끌 만큼은 남긴다
    const lamp = e.currentTarget.parentElement!
    const gap = lamp.getBoundingClientRect().left - lamp.parentElement!.getBoundingClientRect().left + CORD_X
    const minX = -Math.max(TOGGLE_PULL + 1, gap - 18)
    drag.current = { id: e.pointerId, startX: e.clientX - sim.current.x, startY: e.clientY - sim.current.y, minX, moved: false }
  }

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.pointerId !== drag.current.id) return
    const dx = e.clientX - drag.current.startX
    const dy = e.clientY - drag.current.startY
    const far = Math.hypot(dx, dy)
    if (far > 4) drag.current.moved = true
    // 어느 방향이든 MAX_PULL까지만 따라온다
    const k = far > MAX_PULL ? MAX_PULL / far : 1
    sim.current.x = Math.max(drag.current.minX, dx * k)
    sim.current.y = Math.max(-MAX_LIFT, dy * k)
    draw()
  }

  function release(e: React.PointerEvent<HTMLButtonElement>, cancelled: boolean) {
    if (e.pointerId !== drag.current.id) return
    const { moved } = drag.current
    drag.current.id = -1
    if (moved) {
      skipClick.current = true // 당긴 뒤 따라오는 click으로 두 번 바뀌지 않게
      if (!cancelled && Math.hypot(sim.current.x, sim.current.y) > TOGGLE_PULL) toggleLight()
    }
    if (window.matchMedia(CALM).matches) rest()
    else { sim.current.vx = moved && Math.abs(sim.current.x) < 8 ? 50 : 0; spring() }
  }

  function onClick(e: React.MouseEvent) {
    // detail이 0이면 키보드(Enter/Space)로 누른 것 — 항상 받는다
    if (e.detail !== 0 && skipClick.current) { skipClick.current = false; return }
    toggleLight()
    tug(26, 40)
  }

  /* 첫 방문이면 1.5초 뒤 줄을 한 번 살짝 흔들어 알려 준다 */
  useEffect(() => {
    const m = sim.current
    const hint = window.setTimeout(() => {
      if (read(KEY) || read(HINT_KEY) || drag.current.id !== -1 || !window.matchMedia(WIDE).matches) return
      save(HINT_KEY, '1')
      tug(14, 60)
    }, 1500)
    return () => {
      clearTimeout(hint)
      clearTimeout(m.timer)
      cancelAnimationFrame(m.raf)
      m.raf = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 한 번만
  }, [])

  return (
    <div className={s.root}>
      <div className={s.lamp}>
        <svg className={s.svg} width="64" height="190" viewBox="0 0 64 190" aria-hidden="true">
          <defs>
            <radialGradient id="tf-lamp-glow">
              <stop offset="0" stopColor="#f5c542" stopOpacity="0.7" />
              <stop offset="1" stopColor="#f5c542" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle className={s.glow} cx="32" cy="90" r="32" fill="url(#tf-lamp-glow)" />
          {/* 천장에서 내려오는 전선 → 줄 → 전구 → 갓 */}
          <path className={s.line} d="M32 0V56" />
          <path ref={cordRef} className={s.line} d={`M${CORD_X} ${CORD_TOP} L${CORD_X} ${CORD_END}`} />
          <circle className={s.bulb} cx="32" cy="88" r="8" />
          <path className={s.shade} d="M27 56h10l3 7c8 3 14 11 15 21H9c1-10 7-18 15-21z" />
        </svg>
        <button
          ref={handleRef}
          type="button"
          className={s.handle}
          aria-label={lit ? '배경 조명 끄기' : '배경 조명 켜기'}
          aria-pressed={lit}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => release(e, false)}
          onPointerCancel={(e) => release(e, true)}
          onClick={onClick}
        >
          <span className={s.knob} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
