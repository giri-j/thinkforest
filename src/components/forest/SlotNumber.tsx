/* 슬롯머신 숫자 — 자리마다 0~9 띠가 몇 바퀴 돌다가 목표 숫자에서 멈춘다. 왼쪽 자리부터 차례로 멈춘다.
   돌기 시작하는 때는 CSS가 정한다: 부모 [data-rv]에 data-in이 붙으면(화면에 들어오면) 띠가 움직인다.
   쉼표 같은 숫자가 아닌 글자는 돌지 않고 그대로 둔다. 화면 읽기 프로그램에는 원래 숫자만 읽힌다. */
import f from './forest.module.css'

const LAPS = 2 // 멈추기 전에 도는 바퀴 수
const STRIP = Array.from({ length: (LAPS + 1) * 10 }, (_, i) => i % 10)

export default function SlotNumber({ value }: { value: string }) {
  let n = 0
  return (
    <b aria-label={value}>
      {[...value].map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i} aria-hidden>{ch}</span>
        const order = n++
        return (
          <span key={i} className={f.reel} aria-hidden>
            <span className={f.reelStrip} style={{ ['--to' as string]: LAPS * 10 + Number(ch), ['--k' as string]: order }}>
              {STRIP.map((d, j) => <span key={j}>{d}</span>)}
            </span>
          </span>
        )
      })}
    </b>
  )
}
