-- =====================================================================
-- 0006 · 사전 신청을 '계정 없이 이름+이메일'로 전환
--  * 0005의 계정 기반 waitlist(빈 테이블)를 대체
--  * 테이블은 API로 직접 접근 불가(RLS on, 정책 없음) — 아래 RPC로만 읽고 쓴다
--  * 이어서 수정·조회는 신청 시 발급한 edit_token(httpOnly 쿠키)으로만 가능
-- =====================================================================
drop view if exists public.waitlist_stats;
drop table if exists public.waitlist;

create table public.waitlist (
  id            uuid primary key default gen_random_uuid(),
  edit_token    uuid not null unique default gen_random_uuid(),
  name          text not null check (char_length(name) between 1 and 40),
  email         text not null check (char_length(email) <= 254 and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  mode          text check (mode in ('beta', 'notify')),
  read_style    text check (read_style in ('paper', 'ebook', 'both')),
  use_intent    text check (use_intent in ('app_only', 'app_light', 'undecided')),
  price_range   text check (price_range in ('lt30k', '30_50k', '50_80k', 'gte80k')),
  devices       text[] not null default '{}' check (devices <@ array['ios', 'android', 'web']::text[]),
  consent_at    timestamptz not null,   -- [필수] 만 14세 이상 · 개인정보 수집·이용 동의
  source        text check (char_length(source) <= 60),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index waitlist_email_uq on public.waitlist (lower(email));
alter table public.waitlist enable row level security;   -- 정책 없음: 직접 접근 차단
create trigger waitlist_touch before update on public.waitlist for each row execute function public.touch_updated_at();

-- 1단계: 이름 + 이메일 → 편집 토큰 발급 (같은 이메일이면 이름 갱신 + 토큰 재발급)
create or replace function public.waitlist_start(p_name text, p_email text, p_source text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare t uuid;
begin
  insert into waitlist (name, email, consent_at, source)
  values (trim(p_name), lower(trim(p_email)), now(), nullif(left(p_source, 60), ''))
  on conflict (lower(email)) do update
    set name = excluded.name, consent_at = now(), edit_token = gen_random_uuid()
  returning edit_token into t;
  return t;
end $$;

-- 2단계: 참여 방식 + 설문
create or replace function public.waitlist_update(p_token uuid, p_mode text, p_read text, p_use text, p_price text, p_devices text[])
returns boolean language sql security definer set search_path = public as $$
  update waitlist set mode = p_mode, read_style = p_read, use_intent = p_use, price_range = p_price,
         devices = case when p_mode = 'beta' then coalesce(p_devices, '{}') else '{}' end
   where edit_token = p_token
  returning true;
$$;

create or replace function public.waitlist_get(p_token uuid)
returns table (name text, email text, mode text, read_style text, use_intent text, price_range text, devices text[])
language sql stable security definer set search_path = public as $$
  select name, email, mode, read_style, use_intent, price_range, devices from waitlist where edit_token = p_token;
$$;

create or replace function public.waitlist_cancel(p_token uuid)
returns void language sql security definer set search_path = public as $$
  delete from waitlist where edit_token = p_token;
$$;

revoke all on function public.waitlist_start(text, text, text) from public;
revoke all on function public.waitlist_update(uuid, text, text, text, text, text[]) from public;
revoke all on function public.waitlist_get(uuid) from public;
revoke all on function public.waitlist_cancel(uuid) from public;
grant execute on function public.waitlist_start(text, text, text) to anon, authenticated;
grant execute on function public.waitlist_update(uuid, text, text, text, text, text[]) to anon, authenticated;
grant execute on function public.waitlist_get(uuid) to anon, authenticated;
grant execute on function public.waitlist_cancel(uuid) to anon, authenticated;

-- 대시보드(SQL Editor) 전용 집계 — API 비노출
create view public.waitlist_stats with (security_invoker = true) as
select
  count(*)                                          as total,
  count(*) filter (where mode is null)              as name_email_only,
  count(*) filter (where mode = 'beta')             as beta,
  count(*) filter (where mode = 'notify')           as notify,
  count(*) filter (where use_intent = 'app_only')   as app_only,
  count(*) filter (where use_intent = 'app_light')  as app_with_light,
  count(*) filter (where price_range = 'lt30k')     as price_lt30k,
  count(*) filter (where price_range = '30_50k')    as price_30_50k,
  count(*) filter (where price_range = '50_80k')    as price_50_80k,
  count(*) filter (where price_range = 'gte80k')    as price_gte80k
from public.waitlist;
revoke all on public.waitlist_stats from anon, authenticated, public;
