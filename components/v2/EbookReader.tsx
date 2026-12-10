"use client";
import Link from "next/link";
import { useState } from "react";

const PAPER = { white: ["#FFFFFF", "#17151B", "흰 종이"], sepia: ["#F4ECDC", "#3A2E1E", "미색"], dark: ["#17151B", "#E9E6E0", "어둡게"] } as const;
type Paper = keyof typeof PAPER;

export function EbookReader({ book, page, counts, sparkCount }: {
  book: { id: string; title: string; author: string };
  page: { scene: number; title: string; paragraphs: string[][] };
  counts: Record<string, number>; sparkCount: number;
}) {
  const [chrome, setChrome] = useState(false);
  const [hint, setHint] = useState(true);
  const [sel, setSel] = useState<string | null>(null);
  const [fs, setFs] = useState(17);
  const [paper, setPaper] = useState<Paper>("white");
  const [sheet, setSheet] = useState(false);
  const [bg, ink] = PAPER[paper];

  return (
    <main className="relative min-h-dvh overflow-hidden" style={{ background: bg, color: ink }}>
      <button type="button" aria-label="메뉴 보이기·숨기기" onClick={() => { setChrome(!chrome); setHint(false); setSel(null); }} className="absolute inset-0" />
      <article className="relative mx-auto flex max-w-[440px] flex-col gap-5 px-7 pb-24 pt-16" style={{ fontFamily: "'Gowun Batang', serif", fontSize: fs, lineHeight: 1.9 }}>
        {page.paragraphs.map((p, i) => (
          <p key={i} className="m-0 break-keep">
            {p.map((s) => (
              <span key={s}>
                <button type="button" onClick={() => { setSel(s); setChrome(false); setHint(false); }}
                  className="relative inline text-left" style={{ textDecoration: counts[s] ? "underline dotted" : "none", textUnderlineOffset: 5, background: sel === s ? "rgba(121,84,216,.18)" : "transparent" }}>{s}</button>
                {counts[s] > 0 && <span className="ml-1 inline-flex h-5 items-center rounded-full bg-[#7954D8]/15 px-1.5 align-[2px] font-sans text-[11px] font-bold text-[#7954D8]">🔥 {counts[s]}</span>}{" "}
              </span>
            ))}
          </p>
        ))}
      </article>
      {!chrome && <div className="pointer-events-none fixed inset-x-0 bottom-4 mx-auto flex max-w-[440px] justify-between px-7 font-sans text-[11px] opacity-50"><span>장면 {String(page.scene).padStart(2, "0")} · {page.title}</span><span>{book.title}</span></div>}
      {hint && <div className="pointer-events-none fixed left-1/2 top-1/2 w-[190px] -translate-x-1/2 -translate-y-1/2 rounded-[22px] bg-[#17151B]/85 px-4 py-3 text-center font-sans text-[13px] leading-relaxed text-white">화면 가운데를 누르면 메뉴가 나와요<br />문장을 누르면 기록할 수 있어요</div>}

      {chrome && (
        <>
          <header className="hr-fade-in fixed inset-x-0 top-0 z-10 mx-auto flex h-16 max-w-[480px] items-center gap-1 bg-white/95 px-2.5 font-sans text-[#17151B] shadow">
            <Link href={`/books/${book.id}`} aria-label="책 정보로" className="inline-flex size-10 items-center justify-center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></Link>
            <div className="flex flex-1 flex-col"><span className="text-sm font-bold">{book.title}</span><span className="text-[11px] text-black/50">장면 {String(page.scene).padStart(2, "0")} · {page.title}</span></div>
            <Link href={`/books/${book.id}/scenes/${page.scene}`} className="rounded-full bg-[#7954D8] px-3 py-1.5 text-xs font-bold text-white">감상 보기</Link>
          </header>
          <footer className="hr-fade-in fixed inset-x-0 bottom-0 z-10 mx-auto grid max-w-[480px] grid-cols-4 bg-white/95 px-4 pb-6 pt-3 font-sans text-[11px] text-[#17151B] shadow">
            <Link href={`/books/${book.id}`} className="flex flex-col items-center gap-1"><span className="text-lg">☰</span>목차</Link>
            <button type="button" onClick={() => setSheet(true)} className="flex flex-col items-center gap-1"><span className="text-lg font-bold">Aa</span>보기 설정</button>
            <Link href={`/books/${book.id}/scenes/${page.scene}/questions`} className="flex flex-col items-center gap-1"><span className="text-lg">🔥</span>불씨 {sparkCount}</Link>
            <Link href={`/read/${book.id}`} className="flex flex-col items-center gap-1"><span className="text-lg">◎</span>집중</Link>
          </footer>
        </>
      )}

      {sel && (
        <div className="hr-fade-in fixed inset-x-4 bottom-8 z-20 mx-auto flex max-w-[440px] flex-col gap-2 font-sans">
          <span className="max-w-full truncate rounded-lg bg-[#17151B]/85 px-2.5 py-1 text-xs text-white">“{sel}”</span>
          <div className="flex gap-1 rounded-[22px] bg-gradient-to-br from-[#8C6AE2] to-[#7954D8] p-1.5 shadow-xl">
            <Link href={`/read/${book.id}/record?scene=${page.scene}&quote=${encodeURIComponent(sel)}`} className="flex h-[52px] flex-1 flex-col items-center justify-center rounded-[18px] bg-white text-[#17151B]"><b className="text-[13px]">감정 남기기</b><span className="text-[10px] opacity-60">같은 문장 {counts[sel] ?? 0}명</span></Link>
            <Link href={`/books/${book.id}/scenes/${page.scene}/questions`} className="flex h-[52px] flex-1 flex-col items-center justify-center text-white"><b className="text-[13px]">불씨</b><span className="text-[10px] opacity-70">보기 · 받기</span></Link>
            <button type="button" onClick={() => setSel(null)} aria-label="선택 해제" className="w-10 text-lg text-white/80">×</button>
          </div>
        </div>
      )}

      {sheet && (
        <>
          <button type="button" aria-label="시트 닫기" onClick={() => setSheet(false)} className="fixed inset-0 z-20 bg-black/40" />
          <section role="dialog" aria-label="보기 설정" className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-[480px] flex-col gap-3 rounded-t-[28px] bg-white px-5 pb-8 pt-3 font-sans text-[#17151B]">
            <span className="mx-auto h-1 w-10 rounded bg-black/15" />
            <h2 className="text-lg font-extrabold">보기 설정</h2>
            <div className="flex items-center justify-between"><span className="text-sm">글자 크기</span>
              <span className="flex items-center gap-3"><button type="button" onClick={() => setFs(Math.max(14, fs - 1))} className="size-10 rounded-[14px] bg-[#F4F0FB] font-bold">가−</button><b>{fs}</b><button type="button" onClick={() => setFs(Math.min(22, fs + 1))} className="size-10 rounded-[14px] bg-[#F4F0FB] font-bold">가+</button></span>
            </div>
            <div className="flex items-center justify-between"><span className="text-sm">배경</span>
              <span className="flex gap-2.5">{(Object.keys(PAPER) as Paper[]).map((k) => (
                <button key={k} type="button" aria-label={PAPER[k][2]} aria-pressed={paper === k} onClick={() => setPaper(k)} className="size-10 rounded-full" style={{ background: PAPER[k][0], border: paper === k ? "3px solid #7954D8" : "1px solid #ddd" }} />
              ))}</span>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
