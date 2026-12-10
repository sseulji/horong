import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import { requestFriend, respondChat, respondFriend } from "@/lib/actions";
import { Avatar, Kicker } from "@/components/v2/Brand";
import { FriendActions } from "@/components/v2/FriendActions";
import { STATUS_LABEL } from "@/lib/constants";

export const metadata = { title: "불빛" };

const FRIEND_MSG: Record<string, string> = { sent: "친구 요청을 보냈어요.", notfound: "그 닉네임의 독자를 찾지 못했어요.", exists: "이미 요청했거나 친구예요.", empty: "닉네임을 입력해 주세요." };
const ago = (iso: string) => { const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000); return m < 60 ? `${Math.max(1, m)}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`; };

export default async function LightsPage({ searchParams }: { searchParams: Promise<{ tab?: string; friend?: string }> }) {
  const { tab = "replies", friend } = await searchParams;
  const { supabase, user } = await requireUser();
  const [{ data: myNotes }, { data: rooms }, { data: progress }, { data: requests }, { data: lights }, { data: letters }] = await Promise.all([
    supabase.from("notes").select("id, scene_idx, body, books(title), passages(quote)").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20),
    supabase.from("chat_rooms").select("id, requester, addressee, status, expires_at, scene_idx, created_at, books(title)").order("created_at", { ascending: false }).limit(20),
    supabase.rpc("friend_progress"),
    supabase.from("friendships").select("id, requester, addressee").eq("status", "pending"),
    supabase.from("lights").select("id, sender, message, created_at").eq("receiver", user.id).order("created_at", { ascending: false }).limit(5),
    supabase.from("letters").select("id, sender, receiver, body, created_at, read_at").order("created_at", { ascending: false }).limit(10),
  ]);
  const noteIds = (myNotes ?? []).map((n) => n.id);
  const { data: comments } = noteIds.length
    ? await supabase.from("comments").select("id, note_id, user_id, body, created_at").in("note_id", noteIds).neq("user_id", user.id).order("created_at", { ascending: false }).limit(30)
    : { data: [] };
  const ids = [...new Set([
    ...(comments ?? []).map((c) => c.user_id), ...(requests ?? []).flatMap((r) => [r.requester, r.addressee]),
    ...(rooms ?? []).flatMap((r) => [r.requester, r.addressee]), ...(lights ?? []).map((l) => l.sender), ...(letters ?? []).flatMap((l) => [l.sender, l.receiver]),
  ])].filter((i) => i && i !== user.id);
  const { data: names } = ids.length ? await supabase.from("public_profiles").select("id, nickname").in("id", ids) : { data: [] };
  const nick = new Map((names ?? []).map((n) => [n.id, n.nickname as string]));
  const nn = (id: string) => nick.get(id) ?? "독자";

  type FP = { friend_id: string; nickname: string; book_id: string | null; title: string | null; status: string | null; current_scene: number | null; device_connected: boolean };
  const friends = new Map<string, FP[]>();
  ((progress ?? []) as FP[]).forEach((p) => friends.set(p.friend_id, [...(friends.get(p.friend_id) ?? []), p]));
  const now = Date.now();
  const live = (rooms ?? []).filter((r) => r.status === "requested" || (r.status === "open" && r.expires_at && new Date(r.expires_at).getTime() > now));
  const past = (rooms ?? []).filter((r) => !live.includes(r));
  const byNote = new Map<string, typeof comments>();
  (comments ?? []).forEach((c) => byNote.set(c.note_id, [...(byNote.get(c.note_id) ?? []), c]));
  const replied = (myNotes ?? []).filter((n) => byNote.has(n.id));
  const TABS = [["replies", "답글", replied.length], ["rooms", "대화", live.length], ["friends", "친구", friends.size]] as const;

  return (
    <main className="flex flex-col gap-4 px-[18px] pt-3.5">
      <header className="flex h-12 items-center"><h1 className="text-[18px] font-extrabold">불빛</h1></header>
      <nav aria-label="불빛" className="g-seg grid grid-cols-3">
        {TABS.map(([k, l, n]) => (
          <Link key={k} href={`/connect?tab=${k}`} aria-current={tab === k ? "page" : undefined} className="flex h-9 items-center justify-center gap-1 text-[13px] text-ink-2">{l}{n ? <span className="text-[11px] text-flame">{n}</span> : null}</Link>
        ))}
      </nav>

      {tab === "replies" && (
        <section className="flex flex-col gap-2.5">
          <Kicker>내 기록에 온 답글</Kicker>
          {replied.map((n) => (
            <article key={n.id} className="glass flex flex-col gap-2 rounded-[22px] p-3.5">
              <span className="text-[11px] text-ink-3">내 감상 · {(n.books as unknown as { title: string } | null)?.title} · 장면 {n.scene_idx}</span>
              <p className="text-[13px] font-semibold leading-relaxed">“{(n.passages as unknown as { quote: string | null } | null)?.quote ?? n.body}”</p>
              {(byNote.get(n.id) ?? []).slice(0, 3).map((c) => (
                <div key={c.id} className="g-soft flex gap-2 rounded-[16px] px-3 py-2.5">
                  <Avatar name={nn(c.user_id)} size={24} />
                  <div className="flex flex-col gap-0.5"><span className="text-xs font-bold">{nn(c.user_id)} <span className="font-normal text-ink-3">{ago(c.created_at)}</span></span><span className="text-[13px] leading-relaxed">{c.body}</span></div>
                </div>
              ))}
            </article>
          ))}
          {!replied.length && <p className="glass rounded-[22px] px-4 py-4 text-sm text-ink-3">아직 도착한 답글이 없어요. 감상을 남기면 같은 장면의 독자가 답해 줄 거예요.</p>}
        </section>
      )}

      {tab === "rooms" && (
        <section className="flex flex-col gap-2.5">
          <Kicker right="30분 뒤 닫혀요">열린 대화</Kicker>
          {live.map((r) => {
            const other = nn(r.requester === user.id ? r.addressee : r.requester);
            const title = (r.books as unknown as { title: string } | null)?.title ?? "";
            return r.status === "requested" && r.addressee === user.id ? (
              <div key={r.id} className="glass flex flex-col gap-2.5 rounded-[22px] p-3.5">
                <span className="flex items-center gap-2 text-sm"><Avatar name={other} size={28} />{other}님이 『{title}』 장면 {r.scene_idx}에서 대화를 청했어요</span>
                <div className="flex gap-2">
                  <form action={respondChat.bind(null, r.id, true)} className="flex-1"><button className="g-btn h-10 w-full rounded-[14px] text-[13px] font-bold">30분 대화 시작</button></form>
                  <form action={respondChat.bind(null, r.id, false)} className="flex-1"><button className="g-soft h-10 w-full rounded-[14px] text-[13px]">거절</button></form>
                </div>
              </div>
            ) : (
              <Link key={r.id} href={`/chat/${r.id}`} className="glass flex items-center gap-3 rounded-[22px] px-3.5 py-3">
                <Avatar name={other} size={32} />
                <span className="flex flex-1 flex-col"><b className="text-[13px]">『{title}』 장면 {r.scene_idx}</b><span className="text-[11px] text-ink-3">{other} · {r.status === "open" ? "대화 중" : "응답 기다리는 중"}</span></span>
                <span className="g-btn rounded-full px-3 py-1.5 text-xs font-bold">들어가기</span>
              </Link>
            );
          })}
          {!live.length && <p className="glass rounded-[22px] px-4 py-4 text-sm text-ink-3">지금 열린 대화가 없어요. 감상 카드에서 ‘30분 대화’를 청해 보세요.</p>}
          {!!past.length && <>
            <Kicker>지난 대화</Kicker>
            {past.slice(0, 5).map((r) => (
              <div key={r.id} className="flex items-center justify-between border-b line py-2.5 text-[13px]">
                <span>『{(r.books as unknown as { title: string } | null)?.title}』 장면 {r.scene_idx} · {nn(r.requester === user.id ? r.addressee : r.requester)}</span>
                <span className="text-[11px] text-ink-3">{ago(r.created_at)}</span>
              </div>
            ))}
          </>}
        </section>
      )}

      {tab === "friends" && (
        <section className="flex flex-col gap-2.5">
          {!!lights?.length && (
            <div className="glass flex items-center gap-3 rounded-[22px] px-3.5 py-3">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="text-flame"><path d="M12 2c1.2 3.4 4.8 4.6 4.8 9.2A4.8 4.8 0 0 1 7.2 11.2c0-2.4 1.2-3.6 2.4-4.8 0 2.4 1.2 3.6 2.4 3.6 0-3.6-1.2-4.8 0-8z" /></svg>
              <span className="flex flex-1 flex-col"><b className="text-[13px]">{nn(lights[0].sender)}님의 불빛</b><span className="text-[11px] text-ink-3">{lights[0].message ?? "응원의 불빛"} · {ago(lights[0].created_at)}</span></span>
              <span className="text-[11px] text-ink-3">받은 불빛 {lights.length}</span>
            </div>
          )}
          <Kicker right="순위 없이, 각자의 속도로">함께 읽는 친구</Kicker>
          {[...friends.entries()].map(([id, list]) => {
            const b = list.find((x) => x.book_id);
            return (
              <article key={id} className="glass flex flex-wrap items-center gap-3 rounded-[22px] px-3.5 py-3">
                <Avatar name={list[0].nickname} size={40} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <b className="text-sm">{list[0].nickname}{list[0].device_connected && <span className="ml-1.5 text-[11px] font-semibold text-flame">● 독서등 켜짐</span>}</b>
                  <span className="truncate text-[11px] text-ink-3">{b ? `${b.title} · ${b.current_scene ? `장면 ${b.current_scene}` : STATUS_LABEL[b.status ?? "reading"]}` : "지금 읽는 책 없음"}</span>
                </span>
                <FriendActions friend={{ id, nickname: list[0].nickname }} bookId={b?.book_id ?? null} />
              </article>
            );
          })}
          {!friends.size && <p className="glass rounded-[22px] px-4 py-4 text-sm text-ink-3">아직 함께 읽는 친구가 없어요. 닉네임으로 친구를 청해 보세요.</p>}

          {!!letters?.length && <>
            <Kicker>편지</Kicker>
            {letters.slice(0, 4).map((l) => (
              <div key={l.id} className="glass flex gap-2.5 rounded-[22px] p-3.5">
                <Avatar name={nn(l.sender === user.id ? l.receiver : l.sender)} size={28} />
                <div className="flex flex-col gap-0.5"><span className="text-xs font-bold">{l.sender === user.id ? `${nn(l.receiver)}님에게 보냄` : `${nn(l.sender)}님의 편지`} <span className="font-normal text-ink-3">{ago(l.created_at)}</span></span><p className="text-[13px] leading-relaxed">{l.body}</p></div>
              </div>
            ))}
          </>}

          <Kicker>친구 요청</Kicker>
          {(requests ?? []).map((r) => r.addressee === user.id ? (
            <div key={r.id} className="glass flex items-center gap-2.5 rounded-[22px] px-3.5 py-2.5">
              <Avatar name={nn(r.requester)} size={28} /><span className="flex-1 text-[13px]">{nn(r.requester)}님이 친구를 청했어요</span>
              <form action={respondFriend.bind(null, r.id, true)}><button className="g-btn h-8 rounded-full px-3 text-xs font-bold">수락</button></form>
              <form action={respondFriend.bind(null, r.id, false)}><button className="h-8 px-2 text-xs text-ink-3">거절</button></form>
            </div>
          ) : (
            <div key={r.id} className="flex items-center border-b line py-2 text-[13px] text-ink-2">
              <span className="flex-1">{nn(r.addressee)}님에게 요청 보냄</span>
              <form action={respondFriend.bind(null, r.id, false)}><button className="h-8 px-2 text-xs">취소</button></form>
            </div>
          ))}
          <form action={requestFriend} className="flex gap-2">
            <label className="flex flex-1"><span className="sr-only-input">친구 닉네임</span>
              <input name="nickname" maxLength={24} placeholder="친구 닉네임으로 요청" className="glass h-12 min-w-0 flex-1 rounded-full px-4 text-sm outline-none" />
            </label>
            <button className="g-btn h-12 rounded-full px-5 text-sm font-bold">요청</button>
          </form>
          {friend && <p role="status" className="text-xs font-semibold text-flame">{FRIEND_MSG[friend]}</p>}
        </section>
      )}
    </main>
  );
}
