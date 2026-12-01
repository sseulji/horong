export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { cancelWaitlist, setMarketing } from "@/lib/waitlist-actions";
import { signOut } from "@/lib/actions";
import { Horong } from "@/components/Horong";
import { ShareButton } from "@/components/market/ShareButton";

export const metadata = { title: "신청 완료" };

const LAUNCH = process.env.NEXT_PUBLIC_LAUNCH_LABEL || "곧 출시";

export default async function DonePage() {
  const { supabase, user } = await requireUser();
  const { data: row } = await supabase.from("waitlist").select("mode, marketing_opt_in").eq("user_id", user.id).maybeSingle();
  if (!row) redirect("/join/choose");
  const beta = row.mode === "beta";

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-[18px] bg-[radial-gradient(110%_50%_at_50%_22%,#2A2560_0%,#151326_62%)] px-5 pb-7 pt-6">
      <div className="flex flex-1 flex-col items-center justify-center gap-3.5 text-center">
        <Horong state="remember" size={140} />
        <p className="text-[13px] font-bold text-pink">{beta ? "베타테스터 신청 완료" : "출시 알림 신청 완료"}</p>
        <h1 role="status" className="text-[26px] font-extrabold leading-snug tracking-[-0.03em]">
          {beta ? <>호롱의 첫 독자가<br />되어 주셔서 고마워요</> : <>호롱이 켜지면<br />가장 먼저 알려드릴게요</>}
        </h1>
        <p className="text-[15px] leading-relaxed text-ink-2">
          {beta ? <>선정 결과와 베타 안내는<br />가입한 이메일로 보내드려요.</> : <>출시 소식은 가입한 이메일로 보내드려요.</>}
        </p>
      </div>

      <dl className="glass grid grid-cols-[84px_1fr] gap-y-2.5 rounded-[18px] px-[18px] py-4 text-sm">
        <dt className="text-ink-3">이메일</dt><dd className="truncate">{user.email}</dd>
        <dt className="text-ink-3">참여 방식</dt><dd>{beta ? "베타테스터" : "출시 알림"}</dd>
        <dt className="text-ink-3">출시 예정</dt><dd>{LAUNCH}</dd>
        <dt className="text-ink-3">소식 수신</dt>
        <dd className="flex items-center gap-2">
          {row.marketing_opt_in ? "이메일 수신 동의" : "수신 안 함"}
          <form action={setMarketing.bind(null, !row.marketing_opt_in)}>
            <button className="min-h-8 text-xs text-pink underline">{row.marketing_opt_in ? "수신 끊기" : "수신 동의하기"}</button>
          </form>
        </dd>
      </dl>
      {!beta && !row.marketing_opt_in && <p className="text-xs leading-relaxed text-ink-3">출시 알림 메일을 받으려면 ‘수신 동의하기’를 눌러 주세요.</p>}

      <ShareButton />
      <div className="flex flex-wrap justify-center gap-x-5 text-[13px]">
        <Link href="/join/choose" className="inline-flex min-h-10 items-center text-ink-2">참여 방식 바꾸기</Link>
        <Link href="/" className="inline-flex min-h-10 items-center text-ink-2">호롱 소개 다시 보기</Link>
        <form action={cancelWaitlist}><button className="inline-flex min-h-10 items-center text-ink-3">신청 취소</button></form>
        <form action={signOut}><button className="inline-flex min-h-10 items-center text-ink-3">로그아웃</button></form>
      </div>
    </main>
  );
}
