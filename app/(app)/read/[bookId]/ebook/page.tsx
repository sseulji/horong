import { notFound } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { EBOOK } from "@/lib/ebook";
import { EbookReader } from "@/components/v2/EbookReader";

export const metadata = { title: "이북 읽기" };

export default async function EbookPage({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  const pages = EBOOK[bookId];
  if (!pages) notFound();
  const { supabase, user } = await requireUser();
  const [{ data: book }, { data: passages }, { data: qs }] = await Promise.all([
    supabase.from("books").select("id, title, author").eq("id", bookId).maybeSingle(),
    supabase.from("passages").select("quote").eq("book_id", bookId).eq("scene_idx", pages[0].scene),
    supabase.from("questions").select("id").eq("book_id", bookId).eq("scene_idx", pages[0].scene),
  ]);
  if (!book) notFound();
  await supabase.from("user_books").upsert({ user_id: user.id, book_id: bookId, status: "reading" }, { onConflict: "user_id,book_id", ignoreDuplicates: true });
  const counts: Record<string, number> = {};
  pages[0].paragraphs.flat().forEach((s) => { counts[s] = (passages ?? []).filter((p) => p.quote && (s.includes(p.quote) || p.quote.includes(s.slice(0, 18)))).length; });
  return <EbookReader book={book} page={pages[0]} counts={counts} sparkCount={qs?.length ?? 0} />;
}
