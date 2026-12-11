import fs from 'fs'
import path from 'path'
import { imageSize } from 'image-size'
import { getImageProps } from 'next/image'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'

/* 본문 이미지: 실제 가로·세로를 적어 두고(늦게 떠도 글이 밀리지 않게), 화면 근처에 올 때 받는다.
   public 안의 파일은 빌드할 때 크기를 읽는다. 바깥 주소나 읽을 수 없는 파일은 크기 없이 그대로 둔다. */
function imgSize(src?: string): { width?: number; height?: number } {
    if (!src || !src.startsWith('/')) return {}
    try {
        const d = imageSize(fs.readFileSync(path.join(process.cwd(), 'public', decodeURI(src.split('?')[0]))))
        return d.width && d.height ? { width: d.width, height: d.height } : {}
    } catch {
        return {}
    }
}

type ImgProps = React.ImgHTMLAttributes<HTMLImageElement>
const BodyImage = ({ src, alt = '', ...rest }: ImgProps) => {
    const s = typeof src === 'string' ? src : undefined
    const { width, height } = imgSize(s)
    if (s && width && height) {
        // 크기를 알면 Next.js 이미지 최적화를 거쳐 본문 칸(최대 720px)에 맞는 크기·형식(AVIF/WebP)으로 보낸다
        const { props } = getImageProps({ src: s, alt, width, height, sizes: '(max-width: 760px) 92vw, 720px' })
        // eslint-disable-next-line @next/next/no-img-element -- getImageProps가 만든 srcset을 그대로 쓴다
        return <img {...props} alt={alt} loading="lazy" decoding="async" />
    }
    // eslint-disable-next-line @next/next/no-img-element -- 크기를 모르는 이미지는 원본 그대로
    return <img src={s} alt={alt} loading="lazy" decoding="async" {...rest} />
}

/* 글 본문 — 서버에서 HTML로 그려 보낸다.
   (예전에는 브라우저에서 변환해서, 검색엔진이 처음 받는 HTML에 본문·소제목·이미지가 없었다)
   본문 스타일은 desk.module.css의 .body 아래 선택자가 맡는다. 여기서는 제목 id만 붙인다. */
const generateId = (children: unknown): string => {
    if (typeof children === 'string') return children.toLowerCase().replace(/[^\w\s-가-힣]/g, '').replace(/\s+/g, '-')
    if (Array.isArray(children)) return children.map(generateId).join('')
    if (children && typeof children === 'object' && 'props' in children) {
        const p = (children as { props?: { children?: unknown } }).props
        if (p?.children) return generateId(p.children)
    }
    return ''
}

type HProps = React.HTMLAttributes<HTMLHeadingElement>
const components = {
    h1: (props: HProps) => <h1 id={generateId(props.children)} {...props} />,
    h2: (props: HProps) => <h2 id={generateId(props.children)} {...props} />,
    h3: (props: HProps) => <h3 id={generateId(props.children)} {...props} />,
    img: BodyImage,
    // 표는 감싸는 칸 안에서만 가로로 밀리게 — 좁은 화면에서 페이지 전체가 옆으로 밀리지 않도록
    table: (props: React.TableHTMLAttributes<HTMLTableElement>) => <div className="mdx-table"><table {...props} /></div>,
}

export default function MDXContent({ content }: { content: string }) {
    return (
        <div className="mdx-content">
            {/* remark-gfm: 마크다운 표(| a | b |)와 취소선 등을 쓸 수 있게 */}
            <MDXRemote source={content} components={components} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }} />
        </div>
    )
}
