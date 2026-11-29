// GET  /api/likes/:slug              → { count }
// POST /api/likes/:slug { delta: 1|-1 } → { count }
// 좋아요 숫자는 Supabase post_likes 테이블에 있고, 바꾸는 건 post_like_delta 함수만 합니다.
// (테이블 만드는 SQL: supabase_post_likes.sql)
import { createClient } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

const SLUG_RE = /^[a-z0-9-]{1,120}$/

type Ctx = { params: Promise<{ slug: string }> }

export async function GET(_req: NextRequest, context: Ctx) {
    const { slug } = await context.params
    if (!SLUG_RE.test(slug)) return NextResponse.json({ error: 'bad_slug' }, { status: 400 })

    const { data, error } = await createClient()
        .from('post_likes')
        .select('count')
        .eq('slug', slug)
        .maybeSingle()

    if (error) {
        // 테이블을 아직 안 만들었어도 글 화면은 깨지지 않게 0으로 보여줍니다.
        console.error('[likes] 조회 실패', error.code, error.message)
        return NextResponse.json({ count: 0, ready: false })
    }
    return NextResponse.json({ count: data?.count ?? 0 })
}

export async function POST(req: NextRequest, context: Ctx) {
    const { slug } = await context.params
    if (!SLUG_RE.test(slug)) return NextResponse.json({ error: 'bad_slug' }, { status: 400 })

    let delta: unknown
    try {
        delta = ((await req.json()) as { delta?: unknown }).delta
    } catch {
        return NextResponse.json({ error: 'bad_request' }, { status: 400 })
    }
    if (delta !== 1 && delta !== -1) return NextResponse.json({ error: 'bad_delta' }, { status: 400 })

    const { data, error } = await createClient().rpc('post_like_delta', { post_slug: slug, delta })
    if (error) {
        console.error('[likes] 저장 실패', error.code, error.message)
        return NextResponse.json({ error: 'save_failed' }, { status: 503 })
    }
    return NextResponse.json({ count: typeof data === 'number' ? data : 0 })
}
