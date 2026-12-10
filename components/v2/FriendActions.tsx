"use client";
import { useState, useTransition } from "react";
import { sendLetter, sendLight } from "@/lib/actions";
import { Avatar } from "@/components/v2/Brand";

const LIGHTS = ["오늘도 한 장면 응원해요", "같이 읽어서 든든해요", "천천히, 괜찮아요"];

export function FriendActions({ friend, bookId }: { friend: { id: string; nickname: string }; bookId: string | null }) {
  const [sheet, setSheet] = useState<null | "light" | "letter">(null);
  const [pick, setPick] = useState(0);
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  return (
    <>
      <div className="flex gap-1.5">
        <button type="button" onClick={() => { setSheet("light"); setMsg(""); }} className="glass inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-bold">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="text-flame"><path d="M12 2c1.2 3.4 4.8 4.6 4.8 9.2A4.8 4.8 0 0 1 7.2 11.2c0-2.4 1.2-3.6 2.4-4.8 0 2.4 1.2 3.6 2.4 3.6 0-3.6-1.2-4.8 0-8z" /></svg>불빛
        </button>
        <button type="button" onClick={() => { setSheet("letter"); setMsg(""); }} className="glass inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-bold">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>편지
        </button>
      </div>
      {msg && <p role="status" className="basis-full text-xs font-semibold text-flame">{msg}</p>}
      {sheet && (
        <>
          <button type="button" aria-label="시트 닫기" onClick={() => setSheet(null)} className="fixed inset-0 z-40 bg-black/40" />
          <section role="dialog" aria-label={sheet === "light" ? "불빛 보내기" : "편지 쓰기"} className="g-solid hr-fade-in fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-[480px] flex-col gap-3 rounded-t-[32px] px-5 pb-8 pt-3">
            <span className="mx-auto h-1 w-10 rounded bg-track" />
            <div className="flex items-center gap-2.5"><Avatar name={friend.nickname} size={36} /><div className="flex flex-col"><b>{friend.nickname}님에게</b><span className="text-xs text-ink-3">{sheet === "light" ? "하루 한 번, 독서등이 은은하게 빛나요" : "친구만 받을 수 있어요"}</span></div></div>
            {sheet === "light" ? (
              <div className="flex flex-col gap-2">
                {LIGHTS.map((l, i) => (
                  <button key={l} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}
                    className={`h-12 rounded-[18px] px-4 text-left text-sm ${pick === i ? "g-btn font-bold" : "g-soft"}`}>{l}</button>
                ))}
              </div>
            ) : (
              <label className="flex flex-col gap-1.5"><span className="sr-only-input">편지 내용</span>
                <textarea value={body} onChange={(e) => setBody(e.target.value.slice(0, 500))} rows={5} placeholder="같은 책을 읽는 친구에게 천천히 적어 보세요"
                  className="g-soft resize-none rounded-[18px] p-4 text-[15px] leading-relaxed outline-none" />
                <span className="text-right text-[11px] text-ink-3">{body.length}/500</span>
              </label>
            )}
            <button type="button" disabled={pending || (sheet === "letter" && !body.trim())}
              onClick={() => start(async () => {
                const r = sheet === "light" ? await sendLight(friend.id, bookId, LIGHTS[pick]) : await sendLetter(friend.id, body);
                setMsg(r.ok ? (sheet === "light" ? "불빛을 보냈어요" : "편지를 보냈어요") : "보내지 못했어요. 친구 관계를 확인해 주세요");
                if (r.ok) { setBody(""); setSheet(null); }
              })}
              className="g-btn h-12 rounded-[18px] text-[15px] font-bold">{pending ? "보내는 중…" : sheet === "light" ? "불빛 보내기" : "편지 보내기"}</button>
          </section>
        </>
      )}
    </>
  );
}
