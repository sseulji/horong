-- 불빛·편지 도착 알림 종류 추가
alter table public.notifications drop constraint notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind = any (array['comment','question','reaction','chat_request','chat_open','friend_request','light','letter']));
