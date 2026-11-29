'use client';

// ─────────────────────────────────────────────────────────────
// 자석 버튼 링크 — "Magnetic button" 모션
// 커서가 버튼 중심에서 130px 안으로 들어오면 버튼이 커서 쪽으로 끌려가고,
// 안의 글자는 조금 더(상대적으로 덜 무겁게) 따라가 입체감이 생깁니다. 벗어나면 둘 다 튕겨 돌아옵니다.
//
// 스프링은 원본(designbookmark magnetic-button)과 같은 값·같은 적분 방식입니다.
//   버튼 이동 170 · 13 / 글자 이동 220 · 15 / 크기 400 · 18
//   한 프레임 dt는 1/30초로 자르고 4번 나눠 계산합니다.
// 마우스가 있는 기기에서만 움직이고(터치·움직임 줄이기 설정에서는 그냥 링크), 멈추면 rAF도 멈춥니다.
// ─────────────────────────────────────────────────────────────

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

type Spring = { x: number; v: number; t: number; k: number; c: number };
const spring = (x: number, k: number, c: number): Spring => ({ x, v: 0, t: x, k, c });
const step = (sp: Spring, dt: number) => {
  const a = -sp.k * (sp.x - sp.t) - sp.c * sp.v;
  sp.v += a * dt;
  sp.x += sp.v * dt;
};
const settled = (sp: Spring) => Math.abs(sp.x - sp.t) < 1e-3 && Math.abs(sp.v) < 1e-2;

const R = 130; // 끌어당기는 반경(px)

type Props = {
  href: string;
  className?: string;
  children: ReactNode;
};

export default function MagneticLink({ href, className, children }: Props) {
  const btnRef = useRef<HTMLAnchorElement>(null);
  const lblRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const btn = btnRef.current;
    const lbl = lblRef.current;
    if (!btn || !lbl) return;
    // 마우스가 있고 움직임 줄이기를 켜지 않은 경우에만
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const bx = spring(0, 170, 13), by = spring(0, 170, 13);
    const lx = spring(0, 220, 15), ly = spring(0, 220, 15);
    const sc = spring(1, 400, 18);
    const all = [bx, by, lx, ly, sc];
    let px: number | null = null, py = 0;
    let pressed = false;
    let raf: number | null = null;
    let last = 0;

    const retarget = () => {
      // 버튼이 지금 끌려가 있는 만큼을 빼서 "원래 자리"의 중심을 구한다
      const r = btn.getBoundingClientRect();
      const cx = r.left + r.width / 2 - bx.x;
      const cy = r.top + r.height / 2 - by.x;
      let pull = 0, dx = 0, dy = 0;
      if (px !== null) {
        dx = px - cx;
        dy = py - cy;
        const d = Math.hypot(dx, dy);
        pull = d < R ? 1 - (d / R) * 0.35 : 0;
      }
      bx.t = dx * 0.32 * pull; by.t = dy * 0.38 * pull;
      lx.t = dx * 0.14 * pull; ly.t = dy * 0.18 * pull;
      sc.t = pressed ? 0.94 : 1 + 0.06 * pull;
    };

    const render = () => {
      btn.style.transform = `translate(${bx.x.toFixed(2)}px,${by.x.toFixed(2)}px) scale(${sc.x.toFixed(4)})`;
      lbl.style.transform = `translate(${lx.x.toFixed(2)}px,${ly.x.toFixed(2)}px)`;
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      retarget();
      const sub = 4;
      for (let i = 0; i < sub; i++) all.forEach((sp) => step(sp, dt / sub));
      render();
      raf = all.every(settled) ? null : requestAnimationFrame(loop);
    };

    const kick = () => {
      if (raf !== null) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      // 반경 근처일 때만 루프를 깨운다 (페이지 어디서나 움직일 때마다 돌지 않도록)
      const r = btn.getBoundingClientRect();
      const near = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2)) < R + 80;
      if (near || bx.t !== 0 || by.t !== 0) kick();
    };
    const onLeaveWindow = () => { px = null; kick(); };
    const onDown = () => { pressed = true; kick(); };
    const onUp = () => {
      if (!pressed) return;
      pressed = false;
      sc.v = 3; // 손을 떼면 살짝 튀어 오른다
      kick();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);
    btn.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
      btn.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      if (raf !== null) cancelAnimationFrame(raf);
      btn.style.transform = '';
      lbl.style.transform = '';
    };
  }, []);

  return (
    <Link ref={btnRef} href={href} className={className} style={{ willChange: 'transform' }}>
      <span
        ref={lblRef}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', willChange: 'transform' }}
      >
        {children}
      </span>
    </Link>
  );
}
