'use client';

// 링크를 눌렀는데 다음 페이지가 아직 준비되지 않았을 때, 화면 아래 가운데에
// ConveyorLoop를 띄웁니다. App Router에는 "이동 시작" 이벤트가 없어서
// 내부 링크 클릭을 직접 감지하고, 주소(pathname)가 바뀌면 끕니다.
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import ConveyorLoop from '@/components/ui/conveyor-loop';

const SHOW_DELAY_MS = 150; // 이보다 빨리 넘어가면 아예 안 보여줌(깜빡임 방지)
const GIVE_UP_MS = 10000; // 혹시 이동이 취소돼도 영원히 떠 있지 않게

export default function NavigationLoader() {
  const pathname = usePathname();
  // 로더를 띄운 시점의 주소. 지금 주소가 이것과 달라지면(=새 페이지 도착) 자동으로 숨겨집니다.
  const [shownOn, setShownOn] = useState<string | null>(null);
  const visible = shownOn !== null && shownOn === pathname;
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const giveUpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const clear = () => {
      if (showTimer.current) clearTimeout(showTimer.current);
      if (giveUpTimer.current) clearTimeout(giveUpTimer.current);
      showTimer.current = giveUpTimer.current = null;
      setShownOn(null);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // 새 탭 열기 등

      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || !a.href) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;

      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return; // 외부 링크
      if (url.pathname === location.pathname) return; // 같은 페이지(해시·쿼리만 바뀜)

      clear();
      const from = location.pathname;
      showTimer.current = setTimeout(() => setShownOn(from), SHOW_DELAY_MS);
      giveUpTimer.current = setTimeout(clear, GIVE_UP_MS);
    };

    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      clear();
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nav-loader"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none fixed left-1/2 z-[9999] -translate-x-1/2"
          style={{ bottom: 'calc(24px + env(safe-area-inset-bottom))' }}
        >
          <div
            className="flex items-center rounded-full px-4 py-3 shadow-lg"
            style={{
              background: 'rgba(11,15,12,0.85)',
              border: '1px solid rgba(242,237,227,0.12)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            }}
          >
            <ConveyorLoop label="페이지 불러오는 중" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
