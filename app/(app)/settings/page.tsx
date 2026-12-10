import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import { deleteMyContent, signOut, unblockUser } from "@/lib/actions";
import { Avatar, Kicker } from "@/components/v2/Brand";
import { NicknameEdit, ThemeSegment, Toggle, VisibilitySegment } from "@/components/v2/SettingsControls";

export const metadata = { title: "내 호롱" };

const Row = ({ href, label, value }: { href: string; label: string; value?: string }) => (
  <Link href={href} className="flex min-h-[52px] items-center border-b line text-sm"><span className="flex-1">{label}</span><span className="text-xs text-ink-3">{value} ›</span></Link>
);

export default async function MyPage({ searchParams }: { searchParams: Promise<{ deleted?: string; confirm?: string }> }) {
  const { deleted, confirm } = await searchParams;
  const { supabase, user } = await requireUser();
  const [{ data: p }, { data: blocks }, { count: noteCount }, { count: passageCount }, { count: doneCount }, { data: device }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("blocks").select("blocked").eq("blocker", user.id),
    supabase.from("notes").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("passages").select("id", { count: "exact", head: true }).eq("created_by", user.id),
    supabase.from("user_books").select("book_id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "done"),
    supabase.from("devices").select("connected, battery").eq("user_id", user.id).eq("kind", "virtual").maybeSingle(),
  ]);
  const ids = (blocks ?? []).map((b) => b.blocked);
  const { data: names } = ids.length ? await supabase.from("public_profiles").select("id, nickname").in("id", ids) : { data: [] };
  const vis = (p?.default_visibility as "private" | "friends" | "public") ?? "public";

  return (
    <main className="flex flex-col gap-4 px-[18px] pt-3.5">
      <header className="flex h-12 items-center"><h1 className="text-[20px] font-extrabold">내 호롱</h1></header>
      <section className="flex flex-wrap items-center gap-3">
        <Avatar name={p?.nickname ?? "나"} size={52} />
        <span className="flex flex-1 flex-col"><b className="text-[17px]">{p?.nickname}</b><span className="text-xs text-ink-3">{user.email}</span></span>
        <NicknameEdit value={p?.nickname ?? ""} />
      </section>
      <div className="grid grid-cols-3 gap-2">
        {[["저장한 구절", passageCount], ["남긴 감상", noteCount], ["완독", doneCount]].map(([l, n]) => (
          <Link key={l as string} href="/library" className="glass flex flex-col items-center rounded-[20px] py-3"><b className="text-xl">{(n as number) ?? 0}</b><span className="text-[11px] text-ink-3">{l}</span></Link>
        ))}
      </div>
      {deleted && <p role="status" className="text-sm text-danger">감상·질문·대화 기록을 삭제했어요.</p>}

      <section className="flex flex-col gap-2"><Kicker>화면</Kicker><div className="flex items-center gap-3"><span className="flex-1 text-sm">화면 모드</span><div className="w-[210px]"><ThemeSegment /></div></div></section>

      <section className="flex flex-col"><Kicker>읽기</Kicker>
        <Row href="/library" label="내 서재" value="읽는 중 · 멈춤 · 완독" />
        <Toggle k="reduce_motion" label="모션 줄이기" help="호롱 애니메이션·화면 전환을 최소로" on={Boolean(p?.reduce_motion)} />
      </section>

      <section className="flex flex-col gap-1"><Kicker>스포일러 · 공개</Kicker>
        <div className="flex items-center gap-3 py-2"><span className="flex-1 text-sm">새 감상 기본 공개</span><div className="w-[180px]"><VisibilitySegment value={vis} /></div></div>
        <Toggle k="share_progress_with_friends" label="친구에게 진도 보이기" help="꺼도 친구의 진도는 계속 보여요" on={Boolean(p?.share_progress_with_friends)} />
      </section>

      <section className="flex flex-col"><Kicker>연결</Kicker>
        <Toggle k="allow_chat_requests" label="30분 대화 요청 받기" help="요청은 언제든 거절할 수 있어요" on={Boolean(p?.allow_chat_requests)} />
        <Toggle k="light_notifications" label="빛으로 알림 받기" help="끄면 앱 안에서만 조용히 쌓여요" on={Boolean(p?.light_notifications)} />
        <Row href="/connect?tab=friends" label="친구 · 불빛 · 편지" />
      </section>

      <section className="flex flex-col"><Kicker>독서등</Kicker>
        <Row href="/device" label="내 호롱 독서등" value={device?.connected ? `연결됨 · ${device.battery}%` : "연결 안 됨"} />
      </section>

      <section className="flex flex-col"><Kicker>차단한 독자</Kicker>
        {(names ?? []).map((n) => (
          <form key={n.id} action={unblockUser.bind(null, n.id)} className="flex min-h-[52px] items-center border-b line text-sm"><span className="flex-1">{n.nickname}</span><button className="text-xs font-semibold text-flame">차단 해제</button></form>
        ))}
        {!ids.length && <p className="py-2 text-[13px] text-ink-3">차단한 독자가 없어요.</p>}
      </section>

      <section className="flex flex-col pb-4"><Kicker>계정</Kicker>
        <form action={signOut}><button className="flex min-h-[52px] w-full items-center border-b line text-left text-sm">로그아웃</button></form>
        {confirm ? (
          <div role="alertdialog" aria-label="삭제 확인" className="g-solid mt-2 flex flex-col gap-2.5 rounded-[22px] p-4">
            <p className="text-sm leading-relaxed">감상 {noteCount ?? 0}개와 질문·답글·채팅 메시지가 영구 삭제돼요. 되돌릴 수 없어요.</p>
            <div className="flex gap-2">
              <Link href="/settings" className="g-soft flex h-11 flex-1 items-center justify-center rounded-[14px] text-[13px]">취소</Link>
              <form action={deleteMyContent} className="flex-1"><button className="h-11 w-full rounded-[14px] bg-danger text-[13px] font-bold text-white">영구 삭제</button></form>
            </div>
          </div>
        ) : (
          <Link href="/settings?confirm=1" className="flex min-h-[52px] items-center text-sm text-ink-3">내 감상과 대화 모두 삭제</Link>
        )}
      </section>
    </main>
  );
}
