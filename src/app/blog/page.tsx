import BlogIndex from './BlogIndex'

export const metadata = {
    title: 'Forest Desk — 기획의 숲 블로그',
    description: '기획의 숲의 책상. Idea, Trials, Personal, Life — 생각과 시도와 공간의 기록.',
    alternates: { canonical: '/blog', types: { 'application/rss+xml': '/feed.xml' } },
}

export default function BlogPage() {
    return <BlogIndex page={1} />
}
