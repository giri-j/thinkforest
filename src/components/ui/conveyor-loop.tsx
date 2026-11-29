'use client';

// 작은 알약 안에서 점들이 컨베이어처럼 흘러가는 로딩 표시.
// 기본 색은 기획의 숲 팔레트(금색 점 + 은은한 크림 트랙)입니다.
import { motion, useReducedMotion } from 'framer-motion';

type Props = {
  /** 'sm' = 버튼 안, 'md' = 단독 표시 */
  size?: 'sm' | 'md';
  className?: string;
  /** 스크린리더에 읽힐 문구 */
  label?: string;
  /** 'gold' = 어두운 배경 위, 'ink' = 금색 버튼 같은 밝은 배경 위 */
  tone?: 'gold' | 'ink';
};

const TONES = {
  gold: { dot: '#e1b970', track: 'rgba(242,237,227,0.12)' },
  ink: { dot: '#0b0f0c', track: 'rgba(11,15,12,0.14)' },
} as const;

const SIZES = {
  sm: { w: 40, h: 8, dot: 4, gap: 6 },
  md: { w: 64, h: 12, dot: 6, gap: 8 },
} as const;

export const ConveyorLoop = ({
  size = 'md',
  className = '',
  label = '불러오는 중',
  tone = 'gold',
}: Props) => {
  const reduce = useReducedMotion();
  const s = SIZES[size];
  const c = TONES[tone];
  const step = (s.dot + s.gap) * 2; // 점 두 칸만큼 이동하면 자연스럽게 반복됩니다
  const count = Math.ceil((s.w + step) / (s.dot + s.gap)) + 1;

  return (
    <span
      role="status"
      aria-label={label}
      className={`relative inline-block shrink-0 overflow-hidden rounded-full ${className}`}
      style={{ width: s.w, height: s.h, background: c.track }}
    >
      <motion.span
        aria-hidden="true"
        className="absolute left-0 top-0 flex h-full items-center"
        style={{ gap: s.gap, paddingLeft: s.gap / 2 }}
        animate={reduce ? undefined : { x: [0, -step] }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        {Array.from({ length: count }).map((_, i) => (
          <span
            key={i}
            className="block shrink-0 rounded-full"
            style={{ width: s.dot, height: s.dot, background: c.dot }}
          />
        ))}
      </motion.span>
    </span>
  );
};

export default ConveyorLoop;
