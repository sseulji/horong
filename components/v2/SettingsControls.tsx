"use client";
import { useState, useTransition } from "react";
import { useTheme, type ThemeMode } from "@/components/AppShell";
import { saveTheme, setDefaultVisibility, toggleSetting, updateNickname } from "@/lib/actions";

export function ThemeSegment() {
  const { theme, setTheme } = useTheme();
  const [, start] = useTransition();
  const opts: [ThemeMode, string][] = [["system", "시스템"], ["light", "라이트"], ["dark", "다크"]];
  return (
    <div role="radiogroup" aria-label="화면 모드" className="g-seg grid grid-cols-3">
      {opts.map(([k, l]) => (
        <button key={k} type="button" role="radio" aria-checked={theme === k} aria-pressed={theme === k}
          onClick={() => { setTheme(k); start(() => saveTheme(k)); }} className="h-9 text-[13px] text-ink-2">{l}</button>
      ))}
    </div>
  );
}

export function Toggle({ k, label, help, on }: { k: "share_progress_with_friends" | "allow_chat_requests" | "light_notifications" | "reduce_motion"; label: string; help?: string; on: boolean }) {
  const [v, setV] = useState(on);
  const [, start] = useTransition();
  return (
    <div className="flex min-h-[58px] items-center gap-3 border-b line py-2">
      <span className="flex flex-1 flex-col gap-0.5"><span className="text-sm">{label}</span>{help && <span className="text-[11px] text-ink-3">{help}</span>}</span>
      <button type="button" role="switch" aria-checked={v} aria-label={label} onClick={() => { setV(!v); start(() => toggleSetting(k, !v)); }}
        className={`flex h-[28px] w-[48px] shrink-0 items-center rounded-full p-[3px] transition-colors ${v ? "bg-flame justify-end" : "bg-track justify-start"}`}>
        <span className="size-[22px] rounded-full bg-white shadow" />
      </button>
    </div>
  );
}

export function VisibilitySegment({ value }: { value: "private" | "friends" | "public" }) {
  const [v, setV] = useState(value);
  const [, start] = useTransition();
  const opts: ["private" | "friends" | "public", string][] = [["private", "나만"], ["friends", "친구"], ["public", "전체"]];
  return (
    <div role="radiogroup" aria-label="새 감상 기본 공개" className="g-seg grid grid-cols-3">
      {opts.map(([k, l]) => (
        <button key={k} type="button" role="radio" aria-checked={v === k} aria-pressed={v === k} onClick={() => { setV(k); start(() => setDefaultVisibility(k)); }} className="h-9 text-[13px] text-ink-2">{l}</button>
      ))}
    </div>
  );
}

export function NicknameEdit({ value }: { value: string }) {
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState(value);
  const [pending, start] = useTransition();
  if (!edit) return <button type="button" onClick={() => setEdit(true)} className="text-xs text-ink-3">편집 ›</button>;
  return (
    <form className="flex basis-full gap-2" onSubmit={(e) => { e.preventDefault(); start(async () => { await updateNickname(v); setEdit(false); }); }}>
      <label className="flex flex-1"><span className="sr-only-input">닉네임</span><input value={v} onChange={(e) => setV(e.target.value.slice(0, 24))} className="g-soft h-10 min-w-0 flex-1 rounded-[14px] px-3 text-sm outline-none" /></label>
      <button disabled={pending} className="g-btn h-10 rounded-[14px] px-4 text-[13px] font-bold">저장</button>
    </form>
  );
}
