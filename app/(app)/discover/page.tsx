import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import { addBook } from "@/lib/actions";
import { searchBooks } from "@/lib/books";
import { Cover, CoverFill, Kicker } from "@/components/v2/Brand";

export const metadata = { title: "서가" };

type DbBook = { id: string; title: string; author: string; published_year: number | null; cover_url: string | null; isbn13: string | null };

export default async function ShelfPage({ searchParams }: { searchParams: Promise<{ q?: string; error?: string }> }) {
  const { q = "", error } = await searchParams;
  const { supabase, user } = await requireUser();
  const term = q.trim();
  const safe = term.replace(/[%,()]/g, "");

  const [{ data: shelf }, { data: mine }, { data: counts }] = await Promise.all([
    term
      ? /^[0-9-]{10,17}$/.test(term)
        ? supabase.from("books").select("id, title, author, published_year, cover_url, isbn13").eq("isbn13", term.replace(/-/g, "")).limit(12)
        : supabase.from("books").select("id, title, author, published_year, cover_url, isbn13").or(`title.ilike.%${safe}%,author.ilike.%${safe}%`).limit(12)
      : supabase.from("books").select("id, title, author, published_year, cover_url, isbn13").eq("is_public_domain", true).order("published_year").limit(12),
    supabase.from("user_books").select("book_id").eq("user_id", user.id),
    supabase.from("user_books").select("book_id").neq("status", "done"),
  ]);
  const owned = new Set((mine ?? []).map((m) => m.book_id));
  const readers = new Map<string, number>();
  (counts ?? []).forEach((c) => readers.set(c.book_id, (readers.get(c.book_id) ?? 0) + 1));
  const books = (shelf ?? []) as DbBook[];
  const featured = !term ? books.slice().sort((a, b) => (readers.get(b.id) ?? 0) - (readers.get(a.id) ?? 0))[0] : null;
  const ext = term ? await searchBooks(term) : null;

  return (
    <main className="flex flex-col gap-4 px-[18px] pt-3.5">
      <header className="flex h-12 items-center">
        <div className="flex flex-1 flex-col"><h1 className="text-[18px] font-extrabold">호롱 서가</h1><span className="text-[11px] text-ink-3">저작권 만료 작품 · 무료</span></div>
      </header>
      {error && <p role="alert" className="text-sm text-danger">책을 담지 못했어요. 다시 시도해 주세요.</p>}

      <form role="search" className="glass flex h-12 items-center gap-2.5 rounded-full pl-4 pr-1.5">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="text-ink-3"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        <label htmlFor="dq" className="sr-only-input">도서 검색</label>
        <input id="dq" name="q" defaultValue={q} placeholder="제목, 저자, ISBN으로 찾기" className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
        <button className="g-btn h-9 rounded-full px-4 text-[13px] font-bold">검색</button>
      </form>

      {featured && (
        <section className="flex flex-col gap-2">
          <Kicker>이번 주 함께 읽기</Kicker>
          <div className="glass flex flex-col gap-3 rounded-[22px] p-3.5">
            <div className="flex items-center gap-3.5">
              <Cover title={featured.title} author={featured.author} url={featured.cover_url} width={64} />
              <div className="flex flex-col gap-1">
                <span className="text-base font-extrabold">{featured.title}</span>
                <span className="text-[11px] text-ink-3">{featured.author}{featured.published_year ? ` · ${featured.published_year}` : ""}</span>
                <span className="text-[11px] font-bold text-flame">● 지금 {readers.get(featured.id) ?? 0}명이 읽는 중</span>
              </div>
            </div>
            <Link href={`/books/${featured.id}`} className="g-btn flex h-11 items-center justify-center rounded-[16px] text-sm font-bold">읽으러 가기</Link>
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2.5">
        <Kicker right={term ? `${books.length}권` : "만료 · 무료"}>{term ? "호롱에 있는 책" : "책 카드"}</Kicker>
        <div className="grid grid-cols-3 gap-x-3 gap-y-4">
          {books.map((b) => (
            <Link key={b.id} href={`/books/${b.id}`} className="flex flex-col gap-1">
              <CoverFill title={b.title} author={b.author} url={b.cover_url} />
              <span className="mt-1 truncate text-[13px] font-bold">{b.title}</span>
              <span className="truncate text-[11px] text-ink-3">{b.author} · {owned.has(b.id) ? "내 서재" : `${readers.get(b.id) ?? 0}명 읽는 중`}</span>
            </Link>
          ))}
        </div>
        {term && !books.length && <p className="text-sm text-ink-3">호롱에 아직 없는 책이에요.</p>}
      </section>

      {term && (
        <section className="flex flex-col gap-2.5">
          <Kicker>더 많은 책</Kicker>
          {(ext?.hits ?? []).map((b) => (
            <form key={b.externalId} action={addBook} className="glass flex items-center gap-3 rounded-[22px] p-3">
              <Cover title={b.title} author={b.author} url={b.coverUrl} width={40} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-bold">{b.title}</span>
                <span className="truncate text-[11px] text-ink-3">{b.author}{b.publisher ? ` · ${b.publisher}` : ""}{b.year ? ` · ${b.year}` : ""}</span>
              </div>
              {(["title", "author", "externalId", "isbn13", "coverUrl", "publisher", "source"] as const).map((k) => <input key={k} type="hidden" name={k} value={b[k] ?? ""} />)}
              <input type="hidden" name="year" value={b.year ?? ""} />
              <button className="g-btn h-9 shrink-0 rounded-full px-3.5 text-xs font-bold">담기</button>
            </form>
          ))}
          {!ext?.hits?.length && <p className="text-sm text-ink-3">검색 결과가 없거나 외부 검색에 연결할 수 없어요.</p>}
          {ext && <p className="text-[11px] text-ink-3">{ext.attribution}</p>}
        </section>
      )}
    </main>
  );
}
