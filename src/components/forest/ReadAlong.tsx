'use client'

/* 따라 읽기 강조 — 문장을 한 단어씩 읽어 주듯, 금색 알약이 단어 뒤를 따라 미끄러진다. 읽은 단어는 밝아진다.
   알약의 양 끝은 따로 움직이는 스프링이다. 앞쪽 끝은 빠르고 뒤쪽 끝은 느려서, 움직일 때 늘어났다가 단어 폭으로 돌아온다.
   줄이 바뀌면 글자 위를 가로지르지 않고, 다음 줄 단어 왼쪽에서 다시 열린다.
   화면에 들어오면 한 번 읽고 알약이 사라진다. 단어를 누르면 거기서부터 다시 읽는다.
   (designbookmark.com의 Read Along 데모를 옮김 — 스프링 강도·감쇠 값은 데모 그대로) */
import { useEffect, useRef } from 'react'
import f from './forest.module.css'

type Spring = { x: number; v: number; t: number; k: number; c: number }
const S = (x: number, k: number, c: number): Spring => ({ x, v: 0, t: x, k, c })
const step = (s: Spring, dt: number) => {
  const a = -s.k * (s.x - s.t) - s.c * s.v
  s.v += a * dt
  s.x += s.v * dt
}
const PAD = 0.16 // 알약이 단어 양옆으로 더 나가는 폭(em)

export default function ReadAlong({ text, delay = 0.7 }: { text: string; delay?: number }) {
  const rootRef = useRef<HTMLSpanElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const words = text.split(' ')

  useEffect(() => {
    const root = rootRef.current, pill = pillRef.current
    if (!root || !pill) return
    const els = Array.from(root.querySelectorAll<HTMLSpanElement>('[data-w]'))
    const setState = (at: number, done = false) =>
      els.forEach((w, k) => {
        w.classList.toggle(f.raPast, done || k < at)
        w.classList.toggle(f.raNow, !done && k === at)
      })

    // 움직임을 줄이도록 설정한 사람에게는 처음부터 다 읽은 모습으로 보여 준다
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setState(0, true); return }

    const L = S(0, 520, 40), R = S(0, 520, 40), Y = S(0, 600, 48), O = S(0, 300, 30)
    let at = -1, wait = Infinity, lineTop: number | null = null, playing = false, raf = 0, last = 0
    const em = () => parseFloat(getComputedStyle(root).fontSize)
    const dwell = (i: number) => 0.2 + words[i].length * 0.035

    const box = (i: number) => {
      const el = els[i], p = em() * PAD
      return { l: el.offsetLeft - p, r: el.offsetLeft + el.offsetWidth + p, top: el.offsetTop + (el.offsetHeight - em() * 1.3) / 2 }
    }

    function show() {
      setState(at, at >= els.length)
      if (at < 0 || at >= els.length) { O.t = 0; return }
      const b = box(at)
      O.t = 1
      const forward = b.l >= L.t
      if (lineTop === null || Math.abs(b.top - lineTop) > 2 || O.x < 0.05) {
        // 첫 단어이거나 줄이 바뀌면 미끄러지지 않고 단어 왼쪽 끝에서 열린다
        L.x = L.t = b.l; R.x = b.l; Y.x = Y.t = b.top
      }
      lineTop = b.top
      const lead = forward ? R : L, trail = forward ? L : R
      lead.k = 520; lead.c = 40   // 가는 쪽 끝은 빠르게
      trail.k = 210; trail.c = 26 // 뒤쪽 끝은 늦게 따라와서 알약이 늘어난다
      L.t = b.l; R.t = b.r; Y.t = b.top
    }

    function frame(dt: number) {
      if ((wait -= dt) <= 0) {
        if (at >= els.length - 1) { at = els.length; wait = Infinity; show() } // 다 읽음 → 알약이 사라진다
        else { at++; wait = at === els.length - 1 ? 1.4 : dwell(at); show() }
      }
      for (const s of [L, R, Y, O]) step(s, dt)
    }
    function render() {
      pill!.style.transform = `translate(${L.x.toFixed(2)}px,${Y.x.toFixed(2)}px)`
      pill!.style.width = Math.max(0, R.x - L.x).toFixed(2) + 'px'
      pill!.style.opacity = Math.max(0, Math.min(1, O.x)).toFixed(3)
    }
    function loop(now: number) {
      const dt = Math.min((now - last) / 1000, 1 / 30); last = now
      for (let k = 0; k < 4; k++) frame(dt / 4)
      render()
      // 다 읽고 알약이 완전히 사라지면 멈춘다(계속 돌지 않게)
      if (wait === Infinity && O.x < 0.002 && Math.abs(O.v) < 0.002) { playing = false; O.x = 0; render(); return }
      raf = requestAnimationFrame(loop)
    }
    function play(from: number, startDelay: number) {
      at = from - 1; wait = startDelay
      if (from > 0) { at = from; wait = dwell(from); show() }
      if (!playing) { playing = true; last = performance.now(); raf = requestAnimationFrame(loop) }
    }

    const clicks = els.map((el, i) => { const h = () => play(i, 0); el.addEventListener('click', h); return h })
    const io = new IntersectionObserver((en) => {
      if (!en.some((e) => e.isIntersecting)) return
      io.disconnect()
      play(0, delay)
    }, { threshold: 0.4 })
    io.observe(root)

    return () => {
      io.disconnect(); cancelAnimationFrame(raf)
      els.forEach((el, i) => el.removeEventListener('click', clicks[i]))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 문장이 바뀌지 않는 한 한 번만 설정
  }, [text, delay])

  return (
    <span ref={rootRef} className={f.ra} aria-label={text}>
      <span ref={pillRef} className={f.raPill} aria-hidden="true" />
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span data-w className={f.raWord}>{w}</span>{i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  )
}
