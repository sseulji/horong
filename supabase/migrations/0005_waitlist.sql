-- =====================================================================
-- 0005 · 마켓 테스트 사전 신청 (PRD Test 04 · Market Validation)
-- 베타테스터 신청 / 출시 알림 + 선택 설문
-- =====================================================================
create table public.waitlist (
  user_id           uuid primary key references auth.users(id) on delete cascade,
  mode              text not null check (mode in ('beta', 'notify')),
  read_style        text check (read_style in ('paper', 'ebook', 'both')),
  use_intent        text check (use_intent in ('app_only', 'app_light', 'undecided')),
  price_range       text check (price_range in ('lt30k', '30_50k', '50_80k', 'gte80k')),
  devices           text[] not null default '{}' check (devices <@ array['ios', 'android', 'web']::text[]),
  marketing_opt_in  boolean not null default false,   -- [선택] 출시·베타 소식 수신 (광고성 정보)
  terms_agreed_at   timestamptz not null,              -- [필수] 만 14세 이상 · 개인정보 수집·이용
  source            text,                              -- 유입 경로 (utm_source 등)
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

alter table public.waitlist enable row level security;
create policy waitlist_self on public.waitlist for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create trigger waitlist_touch before update on public.waitlist
  for each row execute function public.touch_updated_at();

-- 대시보드(SQL Editor) 전용 집계 뷰 — API에는 노출하지 않음
create or replace view public.waitlist_stats with (security_invoker = true) as
select
  count(*)                                          as total,
  count(*) filter (where mode = 'beta')             as beta,
  count(*) filter (where mode = 'notify')           as notify,
  count(*) filter (where marketing_opt_in)          as marketing_opt_in,
  count(*) filter (where use_intent = 'app_only')   as app_only,
  count(*) filter (where use_intent = 'app_light')  as app_with_light,
  count(*) filter (where price_range = 'lt30k')     as price_lt30k,
  count(*) filter (where price_range = '30_50k')    as price_30_50k,
  count(*) filter (where price_range = '50_80k')    as price_50_80k,
  count(*) filter (where price_range = 'gte80k')    as price_gte80k
from public.waitlist;
revoke all on public.waitlist_stats from anon, authenticated, public;
