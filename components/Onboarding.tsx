"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Horong } from "@/components/Horong";
import { Logo } from "@/components/v2/Brand";

type Style = "paper" | "ebook" | "both";
const STYLES: { k: Style; icon: string; label: string; sub: string }[] = [
  { k: "paper", icon: "/horong/v2/paper.svg", label: "종이책으로 읽어요", sub: "책 옆에 두고 기록만 남겨요" },
  { k: "ebook", icon: "/horong/v2/ebook.svg", label: "이북으로 읽어요", sub: "호롱 서가에서 바로 읽어요" },
  { k: "both", icon: "/horong/v2/both.svg", label: "둘 다 읽어요", sub: "책마다 고를 수 있어요" },
];

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [style, setStyle] = useState<Style | null>(null);
  const [scan, setScan] = useState<"searching" | "found" | "connected">("searching");
  const [theme, setTheme] = useState("system");
  useEffect(() => { try { setTheme(localStorage.getItem("hr-theme") || "system"); } catch {} }, []);
  useEffect(() => {
    if (step !== 2 || scan !== "searching") return;
    const t = setTimeout(() => setScan("found"), 2200);
    return () => clearTimeout(t);
  }, [step, scan]);
  const next = `/login?mode=signup${style ? `&style=${style}` : ""}`;

  if (step === 0) {
    return (
      <main className="hr-app relative flex min-h-dvh flex-col overflow-hidden" data-theme={theme}>
        <span aria-hidden="true" className="hr-drift absolute -left-24 -top-16 size-[360px] rounded-full bg-[radial-gradient(circle,rgba(121,84,216,.4),transparent_68%)]" />
        <span aria-hidden="true" className="hr-drift absolute -right-28 top-72 size-[380px] rounded-full bg-[radial-gradient(circle,rgba(220,210,250,.95),transparent_68%)]" />
        <div className="relative mx-auto flex w-full max-w-[420px] flex-1 flex-col items-center justify-center gap-6 px-6 pt-20 text-center">
          <Horong state="idle" size={200} />
          <h1><Logo height={48} /></h1>
          <p className="text-[15px] leading-relaxed text-ink-2">같은 장면을 읽는 사람들과<br />불빛 하나로 이어지는 독서</p>
        </div>
        <div className="relative mx-auto flex w-full max-w-[420px] flex-col gap-3 px-6 pb-12">
          <button type="button" onClick={() => setStep(1)} className="g-btn h-14 rounded-[22px] text-base font-bold">시작하기</button>
          <Link href="/login" className="py-1.5 text-center text-sm text-ink-2">이미 계정이 있어요 · <b className="text-flame">로그인</b></Link>
        </div>
      </main>
    );
  }

  return (
    <main className="hr-app flex min-h-dvh flex-col" data-theme={theme}>
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col gap-6 px-6 pb-10 pt-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setStep(step - 1)} aria-label="이전" className="inline-flex size-10 items-center justify-center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
          <div className="flex flex-1 gap-1.5" aria-label={`${step} / 3`}>{[1, 2, 3].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-flame" : "bg-track"}`} />)}</div>
        </div>

        {step === 1 && (
          <section className="hr-fade-in flex flex-col gap-6">
            <div className="flex flex-col gap-2"><h2 className="text-[26px] font-extrabold leading-snug">주로 어떻게<br />읽고 계세요?</h2><p className="text-sm text-ink-2">읽는 방식에 맞춰 화면을 준비할게요</p></div>
            <div className="flex flex-col gap-2.5">
              {STYLES.map((s) => (
                <button key={s.k} type="button" aria-pressed={style === s.k} onClick={() => { setStyle(s.k); setTimeout(() => setStep(s.k === "ebook" ? 3 : 2), 260); }}
                  className={`glass flex h-[76px] items-center gap-3.5 rounded-[22px] px-4 text-left ${style === s.k ? "ring-2 ring-flame" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.icon} alt="" width={52} height={52} className="drop-shadow-[0_6px_10px_rgba(50,34,79,.18)]" />
                  <span className="flex flex-col gap-0.5"><b className="text-[17px]">{s.label}</b><span className="text-[13px] text-ink-3">{s.sub}</span></span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="hr-fade-in flex flex-1 flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="text-[26px] font-extrabold leading-snug">{scan === "searching" ? "호롱 독서등을 찾고 있어요" : scan === "found" ? "독서등을 찾았어요" : "연결됐어요"}</h2>
              <p className="text-sm text-ink-2">{scan === "searching" ? "독서등 전원을 켜고 휴대폰 가까이 두세요" : scan === "found" ? "이 독서등이 맞나요?" : "이야기가 도착하면 빛으로 알려 드릴게요"}</p>
            </div>
            {scan === "searching" ? (
              <div className="relative mx-auto mt-6 flex size-40 items-center justify-center rounded-full border-2 border-flame/40">
                <span className="hr-pulse absolute inset-0 rounded-full border-2 border-flame/30" />
                <span className="flex size-[72px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_50%_45%,#fff,#eee7ff_45%,#dcd2fa)] shadow-[0_10px_26px_rgba(121,84,216,.28)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/horong/v2/float.png" alt="호롱" className="w-14" />
                </span>
              </div>
            ) : (
              <div className={`glass flex items-center gap-3.5 rounded-[22px] p-4 ${scan === "connected" ? "ring-2 ring-flame" : ""}`}>
                <span className="flex size-[72px] items-center justify-center rounded-[22px] bg-[radial-gradient(circle_at_50%_45%,#fff,#eee7ff_45%,#dcd2fa)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/horong/v2/main.png" alt="호롱" className="h-14" />
                </span>
                <span className="flex flex-col gap-0.5"><b className="text-[17px]">호롱 독서등</b><span className="text-[13px] text-ink-3">라벤더 퍼플 · 가까이 있어요</span><b className="text-[13px] text-flame">{scan === "connected" ? "연결됨" : "연결 대기"}</b></span>
              </div>
            )}
            <div className="mt-auto flex flex-col gap-2">
              {scan === "found" && <button type="button" onClick={() => setScan("connected")} className="g-btn h-12 rounded-[18px] font-bold">연결하기</button>}
              {scan === "connected" && <button type="button" onClick={() => setStep(3)} className="g-btn h-12 rounded-[18px] font-bold">다음</button>}
              <button type="button" onClick={() => setStep(3)} className="py-2 text-sm text-ink-2 underline">{scan === "connected" ? "" : "아직 독서등이 없어요"}</button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="hr-fade-in flex flex-1 flex-col gap-6">
            <div className="flex flex-col gap-2"><h2 className="text-[26px] font-extrabold leading-snug">준비됐어요</h2><p className="text-sm text-ink-2">계정을 만들면 기록이 안전하게 남아요. 진도는 기본 비공개예요.</p></div>
            <div className="glass flex flex-col gap-2 rounded-[22px] p-4 text-sm">
              <span>읽는 방식 · <b>{STYLES.find((s) => s.k === style)?.label ?? "나중에 정하기"}</b></span>
              <span>독서등 · <b>{scan === "connected" ? "연결됨" : "나중에 연결"}</b></span>
            </div>
            <div className="mx-auto"><Horong state="remember" size={110} /></div>
            <div className="mt-auto flex flex-col gap-2">
              <Link href={next} className="g-btn flex h-12 items-center justify-center rounded-[18px] font-bold">이메일로 시작하기</Link>
              <Link href="/login" className="py-2 text-center text-sm text-ink-2">이미 계정이 있어요</Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
