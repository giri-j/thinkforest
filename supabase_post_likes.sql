-- ─────────────────────────────────────────────────────────────
-- 블로그 좋아요 (로그인 없는 방문자용)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 Run 한 번이면 됩니다.
-- 조회수(post_views)처럼 글 주소(slug)마다 숫자 하나만 저장합니다.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.post_likes (
  slug  text primary key check (slug ~ '^[a-z0-9-]{1,120}$'),
  count integer not null default 0 check (count >= 0),
  updated_at timestamptz not null default now()
);

alter table public.post_likes enable row level security;

-- 누구나 숫자를 읽을 수는 있지만, 직접 쓰기는 막습니다.
drop policy if exists "post_likes readable by everyone" on public.post_likes;
create policy "post_likes readable by everyone"
  on public.post_likes for select using (true);

-- 숫자는 이 함수로만 +1 / -1 됩니다(0 아래로는 안 내려감).
create or replace function public.post_like_delta(post_slug text, delta integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  d integer := greatest(-1, least(1, delta));
  result integer;
begin
  if post_slug !~ '^[a-z0-9-]{1,120}$' then
    raise exception 'invalid slug';
  end if;

  insert into public.post_likes as p (slug, count)
  values (post_slug, greatest(0, d))
  on conflict (slug) do update
    set count = greatest(0, p.count + d),
        updated_at = now()
  returning p.count into result;

  return result;
end;
$$;

revoke all on function public.post_like_delta(text, integer) from public;
grant execute on function public.post_like_delta(text, integer) to anon, authenticated;
