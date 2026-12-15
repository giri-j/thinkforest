import Link from 'next/link'
import ToTopButton from '@/components/ui/ToTopButton'
import s from './desk.module.css'

/* practice3 엔딩의 서명 줄과 같은 모양 */
export default function DeskFooter() {
  return (
    <footer className={`${s.sig} ${s.mono}`}>
      <span>© 기획의 숲 · Forest Desk</span>
      <ToTopButton />
      <span>Think Design Build — <Link href="/about">기리</Link></span>
    </footer>
  )
}
