import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { addBook } from "@/lib/actions";
import { BackLink } from "@/components/ui";
import { Cover, Kicker } from "@/components/v2/Brand";
import { EBOOK } from "@/lib/ebook";

export const metadata = { title: "책 정보" };

export default async function BookPage({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  const { supabase, user } = await requireUser();
  const [{ data: book }, { data: scenes }, { data: ub }, { count: readers }, { data: notes }] = await Promise.all([
    supabase.from("books").select("id, title, author, published_year, cover_url, scene_count, is_public_domain").eq("id", bookId).maybeSingle(),
    supabase.from("scenes").select("idx, title").eq("book_id", bookId).order("idx"),
    supabase.from("user_books").select("current_scene, status").eq("user_id", user.id).eq("book_id", bookId).maybeSingle(),
    supabase.from("user_books").select("user_id", { count: "exact", head: true }).eq("book_id", bookId),
    supabase.from("notes").select("scene_idx").eq("book_id", bookId),
  ]);
  if (!book) notFound();
  const per = new Map<number, number>();
  (notes ?? []).forEach((n) => per.set(n.scene_idx, (per.get(n.scene_idx) ?? 0) + 1));
  const cur = ub?.current_scene ?? 1;
  const hasEbook = Boolean(EBOOK[book.id]);

  return (
    <main className="flex min-h-dvh flex-col gap-4 px-[18px] pb-40 pt-3">
      <header className="flex items-center"><BackLink href="/discover" label="서가로" /></header>
      <section className="flex gap-4">
        <Cover title={book.title} author={book.author} url={book.cover_url} width={96} />
        <div className="flex flex-col gap-1.5 pt-1">
          <h1 className="text-[22px] font-extrabold leading-tight">{book.title}</h1>
          <span className="text-[13px] text-ink-2">{book.author}{book.published_year ? ` · ${book.published_year}` : ""} · {book.scene_count}개 장면</span>
          {book.is_public_domain && <span className="glass w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold">저작권 만료 · 무료</span>}
        </div>
      </section>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="glass flex flex-col rounded-[22px] px-4 py-3"><span className="text-xl font-extrabold">{readers ?? 0}</span><span className="text-[11px] text-ink-3">지금 읽는 독자</span></div>
        <div className="glass flex flex-col rounded-[22px] px-4 py-3"><span className="text-xl font-extrabold">{notes?.length ?? 0}</span><span className="text-[11px] text-ink-3">남겨진 감상</span></div>
      </div>
      <section className="flex flex-col gap-1.5">
        <Kicker>장면 목차 {book.scene_count}</Kicker>
        <ol className="flex flex-col">
          {(scenes ?? []).map((s) => (
            <li key={s.idx}>
              <Link href={`/books/${book.id}/scenes/${s.idx}`} className="flex h-11 items-center gap-3 border-b line text-[13px]">
                <span className="w-6 text-ink-3">{String(s.idx).padStart(2, "0")}</span>
                <span className={`flex-1 ${s.idx === cur && ub ? "font-bold" : ""}`}>{s.title}</span>
                <span className="text-[11px] text-ink-3">{s.idx > cur ? "읽으면 열려요" : `감상 ${per.get(s.idx) ?? 0}`}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <div className="g-solid fixed inset-x-0 bottom-0 z-10 mx-auto flex max-w-[480px] flex-col gap-2 rounded-t-[28px] px-[18px] pb-6 pt-4">
        <span className="text-xs font-semibold text-ink-2">읽기 방식 갈림길</span>
        {ub ? (
          <>
            {hasEbook && <Link href={`/read/${book.id}/ebook`} className="g-btn flex h-12 items-center justify-center rounded-[18px] text-[15px] font-bold">이북으로 읽기</Link>}
            <Link href={`/read/${book.id}`} className={`${hasEbook ? "glass text-ivory" : "g-btn"} flex h-12 items-center justify-center rounded-[18px] text-[15px] font-bold`}>종이책 · 다른 앱으로 읽기</Link>
          </>
        ) : (
          <form action={addBook}><input type="hidden" name="bookId" value={book.id} /><button className="g-btn h-12 w-full rounded-[18px] text-[15px] font-bold">서재에 담고 읽기 시작</button></form>
        )}
        <span className="text-center text-[11px] text-ink-3">나중에 바꿀 수 있어요</span>
      </div>
    </main>
  );
}
