import { MDXRemote } from 'next-mdx-remote/rsc'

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
}

export default function MDXContent({ content }: { content: string }) {
    return (
        <div className="mdx-content">
            <MDXRemote source={content} components={components} />
        </div>
    )
}
