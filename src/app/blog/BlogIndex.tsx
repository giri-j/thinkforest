import Link from 'next/link'
import { getAllPosts, getCategoryCounts } from '@/lib/blog'
import PostGrid from '@/components/blog/desk/PostGrid'
import { numberPosts } from '@/components/blog/desk/PostTable'
import SubjectBar from '@/components/blog/desk/SubjectBar'
import s from '@/components/blog/desk/desk.module.css'

export const PER_PAGE = 24

export async function getPageCount() {
    const posts = await getAllPosts()
    return Math.max(1, Math.ceil(posts.length / PER_PAGE))
}

/* 매거진식 목차 — 제목 한 줄, 주제 줄, 그리고 큰 사진 카드 격자. 발췌문 없이 사진과 제목으로 읽힌다.
   1쪽은 /blog, 2쪽부터는 /blog/page/2 — 모두 빌드 때 미리 만들어 둔다(?page= 쿼리는 매 요청마다 서버가 다시 그려 느렸다). */
export default async function BlogIndex({ page }: { page: number }) {
    const posts = await getAllPosts()
    const counts = await getCategoryCounts()
    const numbers = numberPosts(posts)

    const pages = Math.max(1, Math.ceil(posts.length / PER_PAGE))
    const slice = posts.slice((page - 1) * PER_PAGE, page * PER_PAGE)
    const href = (n: number) => (n <= 1 ? '/blog' : `/blog/page/${n}`)

    return (
        <>
            <header className={`${s.magHead} ${s.in}`}>
                <p className={s.eyebrow}>[ 01 ] — Forest Desk</p>
                <h1 className={s.pageTitle}>Blog<span>생각나는 것들의 기록</span></h1>
            </header>
            <SubjectBar counts={counts} total={posts.length} />

            <section id="entries" className={`${s.gridWrap} ${s.pad} ${s.in2}`} style={{ scrollMarginTop: 24 }}>
                <PostGrid posts={slice} latestSlug={posts[0]?.slug} numbers={numbers} />
                {pages > 1 && (
                    <div className={`${s.pager} ${s.mono}`}>
                        <span>{page > 1 ? <Link href={href(page - 1)}>← Later entries</Link> : null}</span>
                        <span>Page {page} of {pages} · {posts.length} entries</span>
                        <span>{page < pages ? <Link href={href(page + 1)}>Earlier entries →</Link> : null}</span>
                    </div>
                )}
            </section>
        </>
    )
}
