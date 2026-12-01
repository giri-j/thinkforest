import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { deskDate, getAdjacentPosts, getAllPosts, getCategoryMeta, getPostByAlias, getPostBySlug, signDate, type Post } from '@/lib/blog'
import { config } from '@/lib/config'
import MDXContent from '@/components/blog/MDXContent'
import ViewCounter from '@/components/blog/ViewCounter'
import LikeBurst from '@/components/blog/LikeBurst'
import { Divider } from '@/components/blog/desk/Ornaments'
import s from '@/components/blog/desk/desk.module.css'

const AUTHOR = '기리'
const PLACE = 'Seoul'

export async function generateStaticParams() {
    const posts = await getAllPosts()
    return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata(context: { params: Promise<{ slug: string }> }) {
    const params = await context.params
    const post = await getPostBySlug(params.slug)
    if (!post) return {}

    const images = [post.image]
    return {
        title: `${post.title} — Forest Desk`,
        description: post.summary,
        // 대표 주소: ?v= 같은 꼬리나 예전 영어 주소가 중복 페이지로 잡히지 않게 (RSS 링크는 레이아웃 값을 다시 적어 유지)
        alternates: {
            canonical: `/blog/${post.slug}`,
            types: { 'application/rss+xml': '/feed.xml' },
        },
        openGraph: {
            title: post.title,
            description: post.summary,
            type: 'article',
            url: `/blog/${post.slug}`,
            publishedTime: post.date,
            modifiedTime: post.updated || post.date,
            authors: [AUTHOR],
            images,
        },
        // 레이아웃의 기본 공유 이미지(황금 숲)가 아니라 글 커버가 나오게
        twitter: { card: 'summary_large_image', title: post.title, description: post.summary, images },
    }
}

/* 검색엔진용 글 정보(BlogPosting). https://developers.google.com/search/docs/appearance/structured-data/article */
function articleJsonLd(post: Post) {
    const base = config.siteUrl.replace(/\/$/, '')
    const url = `${base}/blog/${post.slug}`
    const data = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.summary,
        image: [`${base}${post.image}`],
        datePublished: post.date,
        dateModified: post.updated || post.date,
        author: { '@type': 'Person', name: AUTHOR, url: `${base}/about` },
        publisher: { '@type': 'Organization', name: '기획의 숲', url: base },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        url,
        inLanguage: 'ko-KR',
        articleSection: post.category,
        keywords: post.tags.join(', '),
    }
    // </script>로 끝나는 문자열이 섞여도 태그가 깨지지 않게 < 를 이스케이프
    return JSON.stringify(data).replace(/</g, '\\u003c')
}

export default async function PostPage(context: { params: Promise<{ slug: string }> }) {
    const { slug } = await context.params
    const all = await getAllPosts()
    const post = all.find((p) => p.slug === slug)
    if (!post) {
        // 예전 영어 주소로 들어오면 번호 주소로 영구 이동 (공유된 옛 링크가 깨지지 않게)
        const moved = await getPostByAlias(slug)
        if (moved) permanentRedirect(`/blog/${moved.slug}`)
        notFound()
    }

    const { newer, older } = await getAdjacentPosts(slug)
    const cat = getCategoryMeta(post.category)

    return (
        <article className={s.pad}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJsonLd(post) }} />
            <ViewCounter slug={slug} />
            <div className={s.narrow}>
                <header className={`${s.postHead} ${s.in}`}>
                    <p className={s.eyebrow}>
                        <Link href="/blog" className={s.back}>← Index</Link>
                        {cat && <> &nbsp;/&nbsp; <Link href={`/blog/category/${cat.slug}`}>[ {cat.no} ] — {cat.key}</Link></>}
                    </p>
                    <h1 className={s.postTitle}>{post.title}</h1>
                    <dl className={`${s.meta} ${s.mono}`}>
                        <div><dt>Author</dt><dd>{AUTHOR}</dd></div>
                        <div><dt>Filed</dt><dd><time dateTime={post.date}>{deskDate(post.date)}</time></dd></div>
                        {post.updated && <div><dt>Updated</dt><dd><time dateTime={post.updated}>{deskDate(post.updated)}</time></dd></div>}
                        <div><dt>Length</dt><dd>{post.readingTime}</dd></div>
                        <div><dt>Subject</dt><dd>{cat ? <Link href={`/blog/category/${cat.slug}`}>{cat.key}</Link> : post.category}</dd></div>
                        <div><dt>Place</dt><dd>{post.place || PLACE}</dd></div>
                    </dl>
                </header>

                <div className={`${s.body} ${s.in2}`}>
                    {post.summary && <p className={s.lead}>{post.summary}</p>}
                    <MDXContent content={post.content} />
                </div>

                <Divider className={s.divider} />

                <div className={s.signoff}>
                    <p>읽어 주셔서 고맙습니다.</p>
                    <p>Yours truly,</p>
                    <p className={s.hand}>{AUTHOR}</p>
                    <span className={s.mono}>{post.place || PLACE}, {signDate(post.date)}</span>
                </div>

                <div style={{ marginTop: 40 }}>
                    <LikeBurst slug={slug} aliases={post.aliases} />
                </div>

                <section className={s.keep}>
                    <span className={`${s.mono} ${s.caps} ${s.grey}`}>다른 글 읽기 — Keep reading</span>
                    <div className={s.keepGrid}>
                        {newer ? (
                            <Link href={`/blog/${newer.slug}`}>
                                <span className={s.mono}>← Newer · {deskDate(newer.date)}</span>
                                <strong>{newer.title}</strong>
                            </Link>
                        ) : <div className={s.none}><span className={s.mono}>← Newer</span><strong>가장 최근 글입니다.</strong></div>}
                        {older ? (
                            <Link href={`/blog/${older.slug}`}>
                                <span className={s.mono}>Older · {deskDate(older.date)} →</span>
                                <strong>{older.title}</strong>
                            </Link>
                        ) : <div className={s.none}><span className={s.mono}>Older →</span><strong>첫 번째 글입니다.</strong></div>}
                    </div>
                </section>
            </div>
        </article>
    )
}
