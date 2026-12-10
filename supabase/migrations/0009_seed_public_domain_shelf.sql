-- 호롱 서가: 저작권 만료 한국 단편 (이북 프로토타입 · 서가 카드)
update public.books set is_public_domain = true where source = 'seed';
insert into public.books (id, title, author, published_year, source, scene_count, is_public_domain) values
  ('00000000-0000-4000-8000-000000000005', '동백꽃', '김유정', 1936, 'seed', 6, true),
  ('00000000-0000-4000-8000-000000000006', '메밀꽃 필 무렵', '이효석', 1936, 'seed', 7, true),
  ('00000000-0000-4000-8000-000000000007', '날개', '이상', 1936, 'seed', 8, true),
  ('00000000-0000-4000-8000-000000000008', '봄봄', '김유정', 1935, 'seed', 6, true)
on conflict (id) do update set is_public_domain = true;
insert into public.scenes (book_id, idx, title)
select b.id, g.i, '장면 ' || g.i
  from public.books b, generate_series(1, b.scene_count) as g(i)
 where b.id in ('00000000-0000-4000-8000-000000000005','00000000-0000-4000-8000-000000000006','00000000-0000-4000-8000-000000000007','00000000-0000-4000-8000-000000000008')
on conflict do nothing;
