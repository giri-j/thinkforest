// GET /api/likes?slugs=a,b,c → { counts: { a: 3, b: 0, c: 12 } }
// 블로그 목록 카드들의 좋아요 숫자를 한 번에 가져옵니다. (한 글씩은 /api/likes/:slug)
import { createClient } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

const SLUG_RE = /^[a-z0-9-]{1,120}$/
const MAX = 60

export async function GET(req: NextRequest) {
    const slugs = [...new Set((req.nextUrl.searchParams.get('slugs') ?? '').split(','))]
        .filter((s) => SLUG_RE.test(s))
        .slice(0, MAX)

    const counts: Record<string, number> = Object.fromEntries(slugs.map((s) => [s, 0]))
    if (slugs.length === 0) return NextResponse.json({ counts })

    const { data, error } = await createClient().from('post_likes').select('slug,count').in('slug', slugs)
    if (error) {
        // 테이블이 아직 없어도 목록은 0으로 보여줍니다.
        console.error('[likes] 목록 조회 실패', error.code, error.message)
        return NextResponse.json({ counts, ready: false })
    }
    for (const row of data ?? []) counts[row.slug as string] = row.count as number
    return NextResponse.json({ counts })
}
