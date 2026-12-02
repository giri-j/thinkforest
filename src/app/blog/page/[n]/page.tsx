import { notFound, permanentRedirect } from 'next/navigation'
import BlogIndex, { getPageCount } from '../../BlogIndex'

/* 블로그 목록 2쪽부터 — /blog/page/2. 글이 24개를 넘으면 빌드 때 쪽수만큼 미리 만들어진다. */
export const dynamicParams = false

export async function generateStaticParams() {
    const pages = await getPageCount()
    // 1쪽은 /blog. 쪽이 하나뿐이어도 빈 목록을 돌려주면 빌드가 경로를 못 만들어 멈추므로 2쪽 자리는 남겨 두고 아래에서 돌려보낸다
    return Array.from({ length: Math.max(1, pages - 1) }, (_, i) => ({ n: String(i + 2) }))
}

export async function generateMetadata(context: { params: Promise<{ n: string }> }) {
    const { n } = await context.params
    return {
        title: `Forest Desk — ${n}쪽`,
        alternates: { canonical: `/blog/page/${n}`, types: { 'application/rss+xml': '/feed.xml' } },
    }
}

export default async function BlogPageN(context: { params: Promise<{ n: string }> }) {
    const { n } = await context.params
    const page = Number(n)
    const pages = await getPageCount()
    if (!Number.isInteger(page) || page < 2) notFound()
    if (page > pages) permanentRedirect('/blog')
    return <BlogIndex page={page} />
}
