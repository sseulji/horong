"use client";
import { useActionState, useState } from "react";
import { Horong } from "@/components/Horong";
import { BackLink } from "@/components/ui";
import { startWaitlist } from "@/lib/waitlist-actions";

const field = "h-[52px] rounded-[14px] border bg-white/5 px-4 text-base font-medium text-ivory outline-none placeholder:text-[#8F8AB8] focus:border-blue";

export function JoinForm({ want, source, initialName = "", initialEmail = "" }: { want?: "beta" | "notify"; source?: string; initialName?: string; initialEmail?: string }) {
  const [state, action, pending] = useActionState(startWaitlist, undefined);
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [consent, setConsent] = useState(false);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const ready = name.trim() && emailOk && consent;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pb-7 pt-3">
      <header className="flex items-center gap-2">
        <BackLink href="/" label="소개로" />
        <span className="flex-1 text-[13px] text-ink-3">1 / 2</span>
      </header>
      <div className="flex items-center gap-3.5">
        <Horong state="idle" size={56} />
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-[-0.03em]">어디로 알려드릴까요?</h1>
          <p className="text-sm text-ink-2">이름과 이메일만 남겨 주세요</p>
        </div>
      </div>

      <form action={action} className="flex flex-1 flex-col gap-5">
        <input type="hidden" name="want" value={want ?? ""} />
        <input type="hidden" name="source" value={source ?? ""} />
        <label className="flex flex-col gap-1.5 text-sm font-semibold">이름
          <input name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required autoComplete="name" placeholder="홍길동" className={`${field} border-lavender/30`} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">이메일
          <input name="email" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="you@example.com"
            className={`${field} ${email.length > 3 && !emailOk ? "border-danger" : "border-lavender/30"}`} />
          {email.length > 3 && !emailOk && <span className="text-xs font-normal text-danger">이메일 형식을 확인해 주세요</span>}
        </label>

        <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-relaxed text-ink-2">
          <input type="checkbox" name="consent" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-flame" />
          <span><span className="font-semibold text-blue">[필수]</span> 만 14세 이상이며, 출시·베타 안내를 위한 이름·이메일 수집·이용에 동의해요. 신청 취소 시 바로 삭제돼요.</span>
        </label>

        {state?.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
        <button type="submit" disabled={!ready || pending} className="mt-auto h-[54px] rounded-full bg-flame text-base font-bold text-white disabled:bg-track">
          {pending ? "저장하는 중…" : "다음"}
        </button>
      </form>
    </main>
  );
}
