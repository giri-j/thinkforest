-- 블로그 글 주소를 번호로 바꾸면서(/blog/manner-lab-... → /blog/3)
-- 조회수·좋아요 기록을 새 열쇠(글 번호)로 복사합니다. Supabase 대시보드 > SQL Editor에서 한 번 실행하세요.
-- 여러 번 실행해도 안전합니다: 새 열쇠 쪽 숫자가 이미 있으면 둘 중 큰 값을 남깁니다.
-- 옛 열쇠 행은 지우지 않고 남겨 둡니다(되돌릴 때를 대비). 필요 없으면 맨 아래 주석을 풀어 지우세요.

with map(old_slug, new_slug) as (
  values
    ('revind-multilink-service', '1'),
    ('self-made-mobile-wedding-invitation', '2'),
    ('manner-lab-instagram-magazine', '3')
)
insert into post_views (slug, count)
select m.new_slug, v.count
from map m join post_views v on v.slug = m.old_slug
on conflict (slug) do update set count = greatest(post_views.count, excluded.count);

with map(old_slug, new_slug) as (
  values
    ('revind-multilink-service', '1'),
    ('self-made-mobile-wedding-invitation', '2'),
    ('manner-lab-instagram-magazine', '3')
)
insert into post_likes (slug, count)
select m.new_slug, l.count
from map m join post_likes l on l.slug = m.old_slug
on conflict (slug) do update set count = greatest(post_likes.count, excluded.count), updated_at = now();

-- 결과 확인
select 'views' as kind, slug, count from post_views where slug in ('1','2','3')
union all
select 'likes', slug, count from post_likes where slug in ('1','2','3')
order by kind, slug;

-- (선택) 옛 열쇠 행 정리 — 새 주소가 잘 돌아가는 걸 확인한 뒤에
-- delete from post_views where slug in ('revind-multilink-service','self-made-mobile-wedding-invitation','manner-lab-instagram-magazine','__probe_none__');
-- delete from post_likes where slug in ('revind-multilink-service','self-made-mobile-wedding-invitation','manner-lab-instagram-magazine');
