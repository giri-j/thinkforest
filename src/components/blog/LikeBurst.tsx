'use client';

// ─────────────────────────────────────────────────────────────
// 블로그 글 좋아요 버튼 — "Like burst" 모션
// 누르면 하트가 눌렸다 튀어 오르며 금색으로 차고, 숲 색 점 8개가 둥글게 퍼졌다 사라지고,
// 숫자가 한 칸 굴러 올라갑니다. 다시 누르면 숫자가 내려가고 하트가 살짝 꺼지며 비워집니다.
//
// 스프링은 원본(designbookmark like-burst)과 같은 값·같은 적분 방식입니다.
//   하트 눌림 H = 강성 520 · 감쇠 13
//   색 채움   F = 300 · 26
//   숫자 굴림 N = 260 · 20
//   한 프레임 dt는 1/30초로 자르고 4번 나눠 계산합니다.
// React 리렌더 없이 ref로 직접 스타일을 바꾸고, 움직임이 멈추면 rAF 루프도 멈춥니다.
// ─────────────────────────────────────────────────────────────

import { useCallback, useEffect, useRef, useState } from 'react';
import s from './LikeBurst.module.css';

type Spring = { x: number; v: number; t: number; k: number; c: number };

const spring = (x: number, k: number, c: number): Spring => ({ x, v: 0, t: x, k, c });
const step = (sp: Spring, dt: number) => {
  const a = -sp.k * (sp.x - sp.t) - sp.c * sp.v;
  sp.v += a * dt;
  sp.x += sp.v * dt;
};
const settled = (sp: Spring) => Math.abs(sp.x - sp.t) < 1e-4 && Math.abs(sp.v) < 1e-3;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

const GOLD = '#e1b970';
// 숲 팔레트: 금 · 호박 · 이끼 · 세이지 · 크림 · 황토 · 연두 · 금
const DOT_COLORS = ['#e1b970', '#d9893b', '#7f9a5c', '#a8bfa0', '#f2ede3', '#c79a52', '#b9c98a', '#e1b970'];
const BURST_SEC = 0.55;
const ROW = 20; // .col b 높이(px)

const fmt = (n: number) => n.toLocaleString('ko-KR');

export default function LikeBurst({ slug, aliases = [] }: { slug: string; aliases?: string[] }) {
  const storageKey = `liked_${slug}`;
  const aliasKey = aliases.join(',');

  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState<number | null>(null); // 내 좋아요까지 포함한 서버 숫자
  const busy = useRef(false);

  const heartRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const colRef = useRef<HTMLSpanElement>(null);
  const dotRefs = useRef<(HTMLElement | null)[]>([]);

  // 스프링 상태 (렌더 사이에 유지)
  const reduce = useRef(false);
  const H = useRef(spring(1, 520, 13));
  const F = useRef(spring(0, 300, 26));
  const N = useRef(spring(0, 260, 20));
  const burstT = useRef(9); // 점 퍼짐 경과 시간(초). 9 = 이미 끝남
  const raf = useRef<number | null>(null);
  const last = useRef(0);

  const render = useCallback(() => {
    const sq = H.current.x;
    if (heartRef.current) {
      heartRef.current.style.transform = `scale(${(sq * (2 - Math.min(sq, 1.15))).toFixed(4)},${sq.toFixed(4)})`;
    }
    const f = clamp(F.current.x, 0, 1);
    if (pathRef.current) {
      pathRef.current.style.fill = `color-mix(in srgb, ${GOLD} ${(f * 100).toFixed(1)}%, transparent)`;
      pathRef.current.style.stroke = f > 0.5 ? GOLD : '';
    }
    // 점: 빠르게 나갔다 느려지며, 작아지고 흐려진다 (0.55초)
    const k = clamp(burstT.current / BURST_SEC, 0, 1);
    const e = 1 - Math.pow(1 - k, 3);
    dotRefs.current.forEach((el, i) => {
      if (!el) return;
      const a = (i / DOT_COLORS.length) * Math.PI * 2 + 0.2;
      const r = 8.5 + e * (19 + (i % 2) * 5); // 원본(26px 하트)을 22px 하트에 맞춰 줄임
      el.style.opacity = k >= 1 ? '0' : (1 - k * k).toFixed(3);
      el.style.transform = `translate(${(Math.cos(a) * r).toFixed(2)}px,${(Math.sin(a) * r).toFixed(2)}px) scale(${(1 - 0.7 * k).toFixed(3)})`;
    });
    if (colRef.current) colRef.current.style.transform = `translateY(${(-ROW * N.current.x).toFixed(2)}px)`;
  }, []);

  const loop = useCallback(
    (now: number) => {
      const dt = Math.min((now - last.current) / 1000, 1 / 30);
      last.current = now;
      const sub = 4;
      for (let i = 0; i < sub; i++) {
        burstT.current += dt / sub;
        step(H.current, dt / sub);
        step(F.current, dt / sub);
        step(N.current, dt / sub);
      }
      render();
      const done = settled(H.current) && settled(F.current) && settled(N.current) && burstT.current >= BURST_SEC;
      raf.current = done ? null : requestAnimationFrame(loop);
    },
    [render],
  );

  const kick = useCallback(() => {
    if (raf.current !== null) return;
    last.current = performance.now();
    raf.current = requestAnimationFrame(loop);
  }, [loop]);

  // 하트·채움·숫자를 "눌림" 또는 "풀림" 상태로 출발시킨다 (원본 toggle과 같은 초기값)
  const animateTo = useCallback(
    (on: boolean) => {
      if (on) {
        H.current.x = 0.6;
        H.current.v = 9;
        F.current.t = 1;
        N.current.t = 1;
        burstT.current = reduce.current ? 9 : 0;
      } else {
        H.current.x = 0.85;
        H.current.v = 3;
        F.current.t = 0;
        N.current.t = 0;
      }
      kick();
    },
    [kick],
  );

  // 처음: 저장된 좋아요 여부 + 서버 숫자. 움직임 없이 최종 모습으로 놓는다.
  useEffect(() => {
    reduce.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce.current) {
      // 움직임 줄이기: 튕김 없이 바로 자리 잡도록 임계 감쇠(원본 tune과 같은 규칙)
      [H, F, N].forEach((r) => (r.current.c = 2 * Math.sqrt(r.current.k)));
    }

    let saved = false;
    try {
      saved = localStorage.getItem(storageKey) === '1';
      // 글 주소가 번호로 바뀌기 전에 누른 좋아요(liked_옛주소)를 새 열쇠로 옮긴다 — 다시 눌러 두 번 세지 않도록
      if (!saved && aliasKey) {
        const old = aliasKey.split(',').find((a) => localStorage.getItem(`liked_${a}`) === '1');
        if (old) {
          localStorage.setItem(storageKey, '1');
          localStorage.removeItem(`liked_${old}`);
          saved = true;
        }
      }
    } catch {}
    F.current = spring(saved ? 1 : 0, 300, F.current.c);
    N.current = spring(saved ? 1 : 0, 260, N.current.c);
    render();
    setLiked(saved); // 브라우저 저장소에서 읽은 값을 한 번 반영

    let alive = true;
    fetch(`/api/likes/${slug}`)
      .then((r) => r.json())
      .then((d: { count?: number }) => {
        if (!alive) return;
        const c = typeof d.count === 'number' ? d.count : 0;
        setCount(saved ? Math.max(c, 1) : c);
      })
      .catch(() => alive && setCount(saved ? 1 : 0));

    return () => {
      alive = false;
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      raf.current = null;
    };
  }, [slug, storageKey, aliasKey, render]);

  const onClick = async () => {
    if (busy.current || count === null) return;
    busy.current = true;

    const next = !liked;
    const before = count;
    setLiked(next);
    setCount(Math.max(0, before + (next ? 1 : -1)));
    animateTo(next);

    try {
      const res = await fetch(`/api/likes/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta: next ? 1 : -1 }),
      });
      const d = (await res.json().catch(() => ({}))) as { count?: number };
      if (!res.ok || typeof d.count !== 'number') throw new Error('save_failed');
      setCount(next ? Math.max(d.count, 1) : d.count);
      try {
        if (next) localStorage.setItem(storageKey, '1');
        else localStorage.removeItem(storageKey);
      } catch {}
    } catch {
      // 저장 실패: 원래대로 되돌린다
      setLiked(!next);
      setCount(before);
      animateTo(!next);
    } finally {
      busy.current = false;
    }
  };

  // 굴러가는 숫자: [내 좋아요 빼고, 내 좋아요 포함] 두 칸
  const base = count === null ? 0 : Math.max(0, count - (liked ? 1 : 0));

  return (
    <div className={s.wrap}>
      <button
        type="button"
        className={s.like}
        aria-pressed={liked}
        aria-label={liked ? `좋아요 취소 (지금 ${fmt(base + 1)}명)` : `이 글에 좋아요 (지금 ${fmt(base)}명)`}
        onClick={onClick}
        disabled={count === null}
      >
        <span className={s.hw}>
          <span className={s.burst} aria-hidden="true">
            {DOT_COLORS.map((c, i) => (
              <i key={i} ref={(el) => { dotRefs.current[i] = el; }} style={{ background: c }} />
            ))}
          </span>
          <svg ref={heartRef} className={s.heart} viewBox="0 0 24 24" aria-hidden="true">
            <path
              ref={pathRef}
              className={s.hp}
              d="M12 20.3s-7.6-4.6-9.2-9.4C1.7 7.6 3.9 4.5 7.1 4.5c2 0 3.6 1.1 4.9 3 1.3-1.9 2.9-3 4.9-3 3.2 0 5.4 3.1 4.3 6.4-1.6 4.8-9.2 9.4-9.2 9.4z"
            />
          </svg>
        </span>
        <span className={s.num} aria-hidden="true">
          <span ref={colRef} className={s.col}>
            <b>{count === null ? '–' : fmt(base)}</b>
            <b>{count === null ? '–' : fmt(base + 1)}</b>
          </span>
        </span>
      </button>
      <span className={s.note} aria-live="polite">
        {liked ? '고맙습니다. 마음 잘 받았어요.' : '이 글이 좋았다면 하트를 눌러 주세요.'}
      </span>
    </div>
  );
}
