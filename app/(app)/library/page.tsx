import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import { removeBook, setStatus } from "@/lib/actions";
import { STATUS_LABEL } from "@/lib/constants";
import { SceneProgress } from "@/components/ui";
import { Cover, Kicker } from "@/components/v2/Brand";

export const metadata = { title: "내 서재" };

const NEXT: Record<string, "reading" | "paused" | "done"> = { reading: "paused", paused: "done", done: "reading" };
type Row = { book_id: string; status: string; current_scene: number | null; books: { title: string; author: string; cover_url: string | null; scene_count: number } };

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ s?: string; added?: string }> }) {
  const { s = "reading", added } = await searchParams;
  const { supabase, user } = await requireUser();
  const [{ data }, { count: passages }, { count: notes }] = await Promise.all([
    supabase.from("user_books").select("book_id, status, current_scene, books(title, author, cover_url, scene_count)").eq("user_id", user.id).order("updated_at", { ascending: false }),
    supabase.from("passages").select("id", { count: "exact", head: true }).eq("created_by", user.id),
    supabase.from("notes").select("id", { count: "exact", head: true }).eq("user_id", user.id),
  ]);
  const all = (data ?? []) as unknown as Row[];
  const by = (k: string) => all.filter((r) => r.status === k);
  const rows = by(s);

  return (
    <main className="flex flex-col gap-4 px-[18px] pt-3.5">
      <header className="flex h-12 items-center">
        <Link href="/settings" aria-label="내 호롱으로" className="mr-1 inline-flex size-10 items-center justify-center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></Link>
        <h1 className="flex-1 text-[18px] font-extrabold">내 서재</h1>
        <Link href="/discover" className="glass rounded-full px-3 py-1.5 text-xs font-semibold">+ 책 추가</Link>
      </header>
      {added && <p role="status" className="glass rounded-[18px] px-4 py-3 text-sm">서재에 담았어요. 이미 있던 책은 그대로 두었어요.</p>}

      <section className="flex flex-col gap-2">
        <Kicker>상태별 분류</Kicker>
        <nav aria-label="독서 상태" className="g-seg grid grid-cols-3">
          {(["reading", "paused", "done"] as const).map((k) => (
            <Link key={k} href={`/library?s=${k}`} aria-current={s === k ? "page" : undefined} className="flex h-9 items-center justify-center text-[13px] text-ink-2">{STATUS_LABEL[k]} {by(k).length}</Link>
          ))}
        </nav>
      </section>

      <ul className="flex flex-col gap-2.5">
        {rows.map((r) => (
          <li key={r.book_id} className="glass flex gap-3 rounded-[22px] p-3">
            <Link href={`/books/${r.book_id}`}><Cover title={r.books.title} author={r.books.author} url={r.books.cover_url} width={48} /></Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
              <Link href={`/books/${r.book_id}`} className="truncate text-[15px] font-bold">{r.books.title}</Link>
              <span className="text-[11px] text-ink-3">{r.books.author}{r.current_scene ? ` · 장면 ${r.current_scene}/${r.books.scene_count}` : ""}</span>
              <SceneProgress total={r.books.scene_count} current={r.current_scene} />
              <div className="mt-0.5 flex items-center gap-2">
                <form action={setStatus.bind(null, r.book_id, NEXT[r.status])}><button className="rounded-full bg-track px-2.5 py-1 text-[11px] font-semibold">{STATUS_LABEL[NEXT[r.status]]}(으)로</button></form>
                <form action={removeBook.bind(null, r.book_id)}><button className="px-1 text-[11px] text-ink-3" aria-label={`${r.books.title} 서재에서 빼기`}>빼기</button></form>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {!rows.length && <p className="p-4 text-center text-sm text-ink-3">이 상태의 책이 없어요.</p>}

      <section className="flex flex-col gap-2">
        <Kicker>내 기록</Kicker>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="glass flex flex-col gap-0.5 rounded-[22px] px-4 py-3"><b className="text-[15px]">저장한 구절 {passages ?? 0}</b><span className="text-[11px] text-ink-3">책갈피 · 독서등이 담은 구절</span></div>
          <div className="glass flex flex-col gap-0.5 rounded-[22px] px-4 py-3"><b className="text-[15px]">감상 {notes ?? 0}</b><span className="text-[11px] text-ink-3">내가 남긴 감정 기록</span></div>
        </div>
      </section>
    </main>
  );
}
