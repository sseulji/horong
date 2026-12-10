-- 불빛(친구에게 보내는 짧은 응원) · 편지 · 화면 모드 · 독서등 빛 설정
alter table public.profiles add column if not exists theme text not null default 'system' check (theme in ('system','light','dark'));
alter table public.devices add column if not exists color_temp integer not null default 3200 check (color_temp between 2200 and 6500);
alter table public.devices add column if not exists preset text not null default 'night' check (preset in ('night','day','sleep','custom'));

create or replace function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from friendships where status = 'accepted'
    and ((requester = a and addressee = b) or (requester = b and addressee = a)));
$$;
revoke all on function public.are_friends(uuid, uuid) from public;
grant execute on function public.are_friends(uuid, uuid) to authenticated;

create table if not exists public.lights (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null references public.profiles(id) on delete cascade,
  receiver uuid not null references public.profiles(id) on delete cascade,
  book_id uuid references public.books(id) on delete set null,
  message text check (char_length(message) <= 60),
  created_at timestamptz not null default now(),
  check (sender <> receiver)
);
create index if not exists lights_receiver_idx on public.lights(receiver, created_at desc);
alter table public.lights enable row level security;
create policy "lights: read own" on public.lights for select to authenticated using (auth.uid() in (sender, receiver));
create policy "lights: send to friend" on public.lights for insert to authenticated
  with check (sender = auth.uid() and public.are_friends(sender, receiver));
create policy "lights: delete own" on public.lights for delete to authenticated using (sender = auth.uid());

create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null references public.profiles(id) on delete cascade,
  receiver uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  read_at timestamptz,
  created_at timestamptz not null default now(),
  check (sender <> receiver)
);
create index if not exists letters_pair_idx on public.letters(receiver, created_at desc);
alter table public.letters enable row level security;
create policy "letters: read own" on public.letters for select to authenticated using (auth.uid() in (sender, receiver));
create policy "letters: send to friend" on public.letters for insert to authenticated
  with check (sender = auth.uid() and public.are_friends(sender, receiver));
create policy "letters: mark read" on public.letters for update to authenticated using (receiver = auth.uid()) with check (receiver = auth.uid());

-- 도착 알림
create or replace function public.notify_light_letter() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into notifications (user_id, kind, actor_id, book_id, ref_id)
  values (new.receiver, case when tg_table_name = 'lights' then 'light' else 'letter' end, new.sender,
          case when tg_table_name = 'lights' then new.book_id else null end, new.id);
  return new;
end $$;
drop trigger if exists lights_notify on public.lights;
create trigger lights_notify after insert on public.lights for each row execute function public.notify_light_letter();
drop trigger if exists letters_notify on public.letters;
create trigger letters_notify after insert on public.letters for each row execute function public.notify_light_letter();
