'use client'

/* 목록 카드 위 좋아요 숫자 — 인스타그램 그리드처럼
   PC: 사진에 마우스를 올리면 어두운 막이 깔리며 가운데에 ♥ 숫자.
   모바일(마우스 없는 기기): 사진 우측 하단에 작은 알약으로 늘 보임(0개면 숨김).
   같은 화면의 카드들이 동시에 부르면 한 번의 요청으로 묶어 가져온다. */

import { useEffect, useState } from 'react'
import s from './desk.module.css'

let queue = new Set<string>()
let waiters: Array<(counts: Record<string, number>) => void> = []
let timer: ReturnType<typeof setTimeout> | null = null

function requestCount(slug: string): Promise<Record<string, number>> {
    queue.add(slug)
    return new Promise((resolve) => {
        waiters.push(resolve)
        if (timer) return
        timer = setTimeout(async () => {
            const slugs = [...queue]
            const done = waiters
            queue = new Set()
            waiters = []
            timer = null
            let counts: Record<string, number> = {}
            try {
                const r = await fetch(`/api/likes?slugs=${encodeURIComponent(slugs.join(','))}`)
                counts = ((await r.json()) as { counts?: Record<string, number> }).counts ?? {}
            } catch {}
            done.forEach((f) => f(counts))
        }, 0)
    })
}

const Heart = ({ filled }: { filled: boolean }) => (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path
            d="M12 20.3s-7.6-4.6-9.2-9.4C1.7 7.6 3.9 4.5 7.1 4.5c2 0 3.6 1.1 4.9 3 1.3-1.9 2.9-3 4.9-3 3.2 0 5.4 3.1 4.3 6.4-1.6 4.8-9.2 9.4-9.2 9.4z"
            fill={filled ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
        />
    </svg>
)

export default function CardLikes({ slug }: { slug: string }) {
    const [count, setCount] = useState<number | null>(null)
    const [mine, setMine] = useState(false)

    useEffect(() => {
        let alive = true
        try {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소 값 한 번 반영
            setMine(localStorage.getItem(`liked_${slug}`) === '1')
        } catch {}
        requestCount(slug).then((c) => alive && setCount(c[slug] ?? 0))
        return () => { alive = false }
    }, [slug])

    if (count === null) return null
    return (
        <span className={s.cardLikes} data-zero={count === 0 ? '' : undefined} aria-hidden="true">
            <span className={`${s.cardLikesInner} ${s.mono}`}>
                <Heart filled={mine || count > 0} />
                <b>{count.toLocaleString('ko-KR')}</b>
            </span>
        </span>
    )
}
