import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import { DevicePill } from "@/components/DevicePill";
import { Avatar, Cover, CoverFill, Kicker, Logo } from "@/components/v2/Brand";
import { SceneProgress } from "@/components/ui";
import { markNotificationsRead } from "@/lib/actions";

export const metadata = { title: "오늘" };

type Book = { id: string; title: string; author: string; cover_url: string | null; scene_count: number };
type Row = { book_id: string; current_scene: number | null; status: string; last_read_at: string | null; books: Book };

export default async function HomePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "friends" } = await searchParams;
  const { supabase, user } = await requireUser();
  const [{ data: reading }, { data: notis }, { data: friends }, { data: rooms }, { data: popular }] = await Promise.all([
    supabase.from("user_books").select("book_id, current_scene, status, last_read_at, books(id, title, author, cover_url, scene_count)")
      .eq("user_id", user.id).neq("status", "done").order("updated_at", { ascending: false }).limit(6),
    supabase.from("notifications").select("id, kind, book_id").eq("user_id", user.id).is("read_at", null).limit(30),
    supabase.rpc("friend_progress"),
    supabase.from("chat_rooms").select("id, status, scene_idx, expires_at, books(title)").in("status", ["requested", "open"]).order("created_at", { ascending: false }).limit(3),
    supabase.from("books").select("id, title, author, cover_url").eq("is_public_domain", true).limit(4),
  ]);
  const rows = (reading ?? []) as unknown as Row[];
  const now = Date.now();
  const live = (rooms ?? []).filter((r) => r.status === "requested" || (r.expires_at && new Date(r.expires_at).getTime() > now));
  type FP = { friend_id: string; nickname: string; book_id: string | null; title: string | null; current_scene: number | null };
  const fr = ((friends ?? []) as FP[]).filter((f) => f.book_id).slice(0, 4);
  const unread = notis?.length ?? 0;

  return (
    <main className="flex flex-col gap-4 px-[18px] pt-3.5">
      <header className="flex h-12 items-center gap-2">
        <Logo height={26} />
        <span className="flex-1" />
        <form action={markNotificationsRead}>
          <button aria-label={`읽지 않은 소식 ${unread}개 모두 확인`} className="relative inline-flex size-10 items-center justify-center rounded-full text-ivory">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" /></svg>
            {unread > 0 && <span className="g-btn absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold">{unread}</span>}
          </button>
        </form>
        <DevicePill />
      </header>

      <Link href="/discover" className="relative block h-[128px] overflow-hidden rounded-[22px] shadow-[0_14px_34px_rgb(50_34_79/0.25)]"
        style={{ background: "linear-gradient(180deg,rgba(27,22,48,.05),rgba(27,22,48,.78)), url(/horong/v2/promo.jpg) 30% 40%/cover" }}>
        <span className="absolute right-3 top-3 text-[11px] text-white/80">1 / 3</span>
        <span className="absolute bottom-3.5 left-4 flex flex-col gap-1 text-white">
          <span className="g-btn w-fit rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide">OFFLINE</span>
          <span className="text-[17px] font-extrabold">오프라인 독서모임 OPEN</span>
          <span className="text-xs text-white/85">12월 『운수 좋은 날』 함께 읽기 · 성수 · 8명 모집</span>
        </span>
      </Link>

      <section className="flex flex-col gap-2">
        <Kicker right="내가 읽은 장면까지">지금 열린 30분 대화</Kicker>
        {live.length ? live.map((r) => (
          <Link key={r.id} href={`/chat/${r.id}`} className="glass flex items-center gap-3 rounded-[22px] px-3.5 py-3">
            <span className="size-2.5 rounded-full bg-flame shadow-[0_0_10px_#7954d8]" />
            <span className="flex flex-1 flex-col gap-0.5">
              <span className="text-[13px] font-bold">{(r.books as unknown as { title: string } | null)?.title} · 장면 {r.scene_idx}</span>
              <span className="text-[11px] text-ink-3">{r.status === "open" ? "대화 중" : "응답 기다리는 중"}</span>
            </span>
            <span className="g-btn rounded-full px-3.5 py-2 text-xs font-bold">들어가기</span>
          </Link>
        )) : (
          <Link href="/connect" className="glass flex items-center justify-between rounded-[22px] px-4 py-3.5 text-[13px]">
            <span>같은 장면에서 열린 대화를 찾아볼까요?</span><span className="text-ink-3">›</span>
          </Link>
        )}
      </section>

      {rows.length > 0 && (
        <section className="flex flex-col gap-2">
          <Kicker right={`읽는 중 ${rows.length}권`}>이어 읽기</Kicker>
          <div className="no-scrollbar -mx-[18px] -mb-6 -mt-2.5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-[18px] pb-6 pt-2.5">
            {rows.map((r) => (
              <article key={r.book_id} className="glass flex w-[286px] shrink-0 snap-start flex-col gap-2.5 rounded-[22px] p-3">
                <div className="flex items-center gap-2.5">
                  <Cover title={r.books.title} author={r.books.author} url={r.books.cover_url} width={42} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="truncate text-sm font-bold">{r.books.title}</span>
                    <span className="text-[11px] text-ink-3">{r.books.author}{r.current_scene ? ` · 장면 ${r.current_scene}/${r.books.scene_count}` : ""}</span>
                    <SceneProgress total={r.books.scene_count} current={r.current_scene} />
                  </div>
                </div>
                <Link href={`/books/${r.book_id}`} className="g-btn flex h-10 items-center justify-center rounded-[14px] text-[13px] font-bold">이어 읽기</Link>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2.5">
        <div role="tablist" aria-label="다른 사람들이 읽는 책" className="flex gap-4">
          {[["friends", "친구가 읽는 책"], ["popular", "지금 많이 읽는 책"]].map(([k, l]) => (
            <Link key={k} role="tab" aria-selected={tab === k} href={`/home?tab=${k}`} scroll={false}
              className={`h-[30px] border-b-2 text-[13px] font-bold ${tab === k ? "border-ivory text-ivory" : "border-transparent text-ink-3"}`}>{l}</Link>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          {tab === "friends"
            ? fr.map((f) => (
              <Link key={`${f.friend_id}${f.book_id}`} href={`/books/${f.book_id}`} className="flex flex-col gap-1">
                <span className="relative"><CoverFill title={f.title ?? ""} /><Avatar name={f.nickname} size={24} className="absolute -bottom-1.5 -left-1.5 border-2 border-white" /></span>
                <span className="mt-1 text-[11px] text-ink-3">{f.nickname}</span>
                <span className="truncate text-xs font-bold">{f.title}</span>
              </Link>
            ))
            : (popular ?? []).map((b) => (
              <Link key={b.id} href={`/books/${b.id}`} className="flex flex-col gap-1">
                <CoverFill title={b.title} author={b.author} url={b.cover_url} />
                <span className="mt-1 truncate text-xs font-bold">{b.title}</span>
              </Link>
            ))}
        </div>
        {tab === "friends" && !fr.length && <p className="text-[13px] text-ink-3">아직 함께 읽는 친구가 없어요. 불빛 탭에서 친구를 찾아보세요.</p>}
      </section>
    </main>
  );
}
