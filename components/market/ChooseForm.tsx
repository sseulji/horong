"use client";
import { useState, useTransition } from "react";
import { Horong } from "@/components/Horong";
import { BackLink } from "@/components/ui";
import { saveWaitlist } from "@/lib/waitlist-actions";
import type { HorongState } from "@/lib/constants";

type Mode = "beta" | "notify";
type Answers = { mode: Mode | null; read_style: string | null; use_intent: string | null; price_range: string | null; devices: string[] };

const OPTIONS: { id: Mode; state: HorongState; title: string; desc: string }[] = [
  { id: "beta", state: "connect", title: "베타테스터 신청", desc: "출시 전에 먼저 써보고 의견을 들려주세요. 선정되면 이메일로 안내드려요." },
  { id: "notify", state: "receive", title: "출시 알림만 받기", desc: "정식 출시되면 가장 먼저 알려드릴게요." },
];

const QUESTIONS: { key: "read_style" | "use_intent" | "price_range"; title: string; choices: [string, string][] }[] = [
  { key: "read_style", title: "주로 어떻게 책을 읽나요?", choices: [["paper", "종이책"], ["ebook", "전자책"], ["both", "둘 다"]] },
  { key: "use_intent", title: "호롱을 어떻게 쓰고 싶나요?", choices: [["app_only", "앱만"], ["app_light", "앱 + 스마트 독서등"], ["undecided", "아직 모르겠어요"]] },
  { key: "price_range", title: "스마트 독서등의 적정 가격은?", choices: [["lt30k", "3만 원 미만"], ["30_50k", "3~5만 원"], ["50_80k", "5~8만 원"], ["gte80k", "8만 원 이상"]] },
];
const DEVICES: [string, string][] = [["ios", "iPhone"], ["android", "Android"], ["web", "PC 웹"]];

function Chip({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="min-h-10 rounded-full border px-3.5 text-[13px] font-semibold"
      style={{ background: on ? "#E0B8F2" : "transparent", color: on ? "#151326" : "#F3E8E5", borderColor: on ? "#E0B8F2" : "rgba(169,163,239,0.35)" }}>{label}</button>
  );
}

export function ChooseForm({ initial, editing, canceled }: { initial: Answers; editing: boolean; canceled: boolean }) {
  const [a, setA] = useState<Answers>(initial);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const toggle = (k: "read_style" | "use_intent" | "price_range", v: string) => setA({ ...a, [k]: a[k] === v ? null : v });

  const submit = () => {
    if (!a.mode) return;
    setError("");
    start(async () => {
      const r = await saveWaitlist({
        mode: a.mode!,
        read_style: a.read_style as "paper" | "ebook" | "both" | null,
        use_intent: a.use_intent as "app_only" | "app_light" | "undecided" | null,
        price_range: a.price_range as "lt30k" | "30_50k" | "50_80k" | "gte80k" | null,
        devices: a.devices as ("ios" | "android" | "web")[],
      });
      if (r?.error) setError(r.error);
    });
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-[18px] px-5 pb-7 pt-3">
      <header className="flex items-center gap-2">
        <BackLink href="/" label="소개로" />
        <span className="flex-1 text-[13px] text-ink-3">{editing ? "참여 방식 바꾸기" : "2 / 2 · 참여 방식"}</span>
      </header>
      {canceled && <p role="status" className="rounded-xl bg-surface-1 px-3.5 py-2.5 text-sm text-pink">신청을 취소했어요. 다시 신청하려면 아래에서 골라 주세요.</p>}
      <h1 className="text-2xl font-extrabold leading-snug tracking-[-0.03em]">호롱과 어떻게<br />함께할까요?</h1>

      <div role="radiogroup" aria-label="참여 방식" className="flex flex-col gap-2.5">
        {OPTIONS.map((o) => {
          const on = a.mode === o.id;
          return (
            <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => setA({ ...a, mode: o.id })}
              className="flex items-center gap-3.5 rounded-[20px] border-[1.5px] p-4 text-left"
              style={{ borderColor: on ? "#A9A3EF" : "rgba(169,163,239,0.25)", background: on ? "rgba(104,100,199,0.22)" : "rgba(255,255,255,0.04)" }}>
              <Horong state={o.state} size={48} />
              <span className="flex flex-1 flex-col gap-1">
                <span className="text-base font-bold">{o.title}</span>
                <span className="text-[13px] leading-normal text-ink-2">{o.desc}</span>
              </span>
              <span aria-hidden="true" className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-full border-2" style={{ borderColor: on ? "#A9A3EF" : "rgba(169,163,239,0.25)" }}>
                <span className="size-2.5 rounded-full" style={{ background: on ? "#E0B8F2" : "transparent" }} />
              </span>
            </button>
          );
        })}
      </div>

      <section aria-label="간단한 질문" className="flex flex-col gap-4 border-t line pt-1">
        <p className="mt-2 text-[13px] text-ink-3">더 나은 호롱을 위한 질문이에요 · 선택 응답</p>
        {QUESTIONS.map((q) => (
          <fieldset key={q.key} className="flex flex-col gap-2">
            <legend className="mb-2 text-[15px] font-bold">{q.title}</legend>
            <div className="flex flex-wrap gap-2">
              {q.choices.map(([v, label]) => <Chip key={v} on={a[q.key] === v} label={label} onClick={() => toggle(q.key, v)} />)}
            </div>
          </fieldset>
        ))}
        {a.mode === "beta" && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[15px] font-bold">베타에 사용할 기기 <span className="font-normal text-ink-3">여러 개 선택</span></legend>
            <div className="flex flex-wrap gap-2">
              {DEVICES.map(([v, label]) => {
                const on = a.devices.includes(v);
                return <Chip key={v} on={on} label={label} onClick={() => setA({ ...a, devices: on ? a.devices.filter((d) => d !== v) : [...a.devices, v] })} />;
              })}
            </div>
          </fieldset>
        )}
      </section>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="button" onClick={submit} disabled={!a.mode || pending} className="mt-2 h-[54px] shrink-0 rounded-full bg-flame text-base font-bold text-white disabled:bg-track">
        {pending ? "저장하는 중…" : a.mode === "beta" ? "베타테스터 신청하기" : a.mode === "notify" ? "출시 알림 신청하기" : "참여 방식을 골라 주세요"}
      </button>
    </main>
  );
}
