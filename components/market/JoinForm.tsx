"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Horong } from "@/components/Horong";
import { BackLink } from "@/components/ui";
import { joinSignUp } from "@/lib/waitlist-actions";

const field = "h-[50px] rounded-[14px] border bg-white/5 px-4 text-[15px] font-medium text-ivory outline-none placeholder:text-[#8F8AB8] focus:border-blue";

function Check({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-md border-[1.5px] text-[13px] text-night"
      style={{ borderColor: on ? "#E0B8F2" : "rgba(169,163,239,0.5)", background: on ? "#E0B8F2" : "transparent" }}>{on ? "✓" : ""}</span>
  );
}

export function JoinForm({ want, source }: { want?: "beta" | "notify"; source?: string }) {
  const [state, action, pending] = useActionState(joinSignUp, undefined);
  const [nick, setNick] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [agree, setAgree] = useState({ age: false, privacy: false, marketing: want === "notify" });
  const all = agree.age && agree.privacy && agree.marketing;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const ready = nick.trim() && emailOk && pw.length >= 6 && agree.age && agree.privacy;
  const TERMS = [
    ["age", "[필수]", "만 14세 이상이에요", true],
    ["privacy", "[필수]", "개인정보 수집·이용 동의 (이메일·닉네임, 출시 안내 목적)", true],
    ["marketing", "[선택]", "출시·베타 소식 이메일 수신 동의", false],
  ] as const;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-[18px] px-5 pb-7 pt-3">
      <header className="flex items-center gap-2">
        <BackLink href="/" label="소개로" />
        <span className="flex-1 text-[13px] text-ink-3">1 / 2 · 가입</span>
      </header>
      <div className="flex items-center gap-3.5">
        <Horong state="idle" size={56} />
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-[-0.03em]">먼저 간단히 가입해요</h1>
          <p className="text-sm text-ink-2">출시되면 이 계정으로 바로 시작할 수 있어요</p>
        </div>
      </div>

      <form action={action} className="flex flex-1 flex-col gap-[18px]">
        <input type="hidden" name="want" value={want ?? ""} />
        <input type="hidden" name="source" value={source ?? ""} />
        <label className="flex flex-col gap-1.5 text-sm font-semibold">닉네임
          <input name="nickname" value={nick} onChange={(e) => setNick(e.target.value)} maxLength={24} required placeholder="다른 독자에게 보일 이름" className={`${field} border-lavender/30`} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">이메일
          <input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="출시 소식을 받을 이메일"
            className={`${field} ${email.length > 3 && !emailOk ? "border-danger" : "border-lavender/30"}`} />
          {email.length > 3 && !emailOk && <span className="text-xs font-normal text-danger">이메일 형식을 확인해 주세요</span>}
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">비밀번호
          <input name="password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={6} autoComplete="new-password" placeholder="6자 이상" className={`${field} border-lavender/30`} />
        </label>

        <fieldset className="flex flex-col gap-1 rounded-2xl border line px-4 py-3.5">
          <legend className="sr-only-input">약관 동의</legend>
          <button type="button" role="checkbox" aria-checked={all} onClick={() => setAgree({ age: !all, privacy: !all, marketing: !all })}
            className="flex min-h-11 items-center gap-2.5 border-b line text-left text-[15px] font-bold">
            <Check on={all} />전체 동의
          </button>
          {TERMS.map(([k, tag, label, req]) => (
            <button key={k} type="button" role="checkbox" aria-checked={agree[k]} onClick={() => setAgree({ ...agree, [k]: !agree[k] })}
              className="flex min-h-10 items-center gap-2.5 text-left text-sm font-medium text-[#D9D4F2]">
              <Check on={agree[k]} />
              <span><span className="font-semibold" style={{ color: req ? "#86B9FF" : "#A39FC9" }}>{tag}</span> {label}</span>
            </button>
          ))}
          {agree.age && <input type="hidden" name="age" value="on" />}
          {agree.privacy && <input type="hidden" name="privacy" value="on" />}
          {agree.marketing && <input type="hidden" name="marketing" value="on" />}
        </fieldset>

        {state?.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
        <button type="submit" disabled={!ready || pending}
          className="mt-auto h-[54px] rounded-full bg-flame text-base font-bold text-white disabled:bg-track">{pending ? "가입하는 중…" : "가입하고 계속하기"}</button>
        <p className="text-center text-[13px] text-ink-3">이미 가입했나요? <Link href="/login" className="font-semibold text-pink">로그인</Link></p>
      </form>
    </main>
  );
}
