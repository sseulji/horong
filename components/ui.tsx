import Link from "next/link";
import { emotionLabel } from "@/lib/constants";
import { Cover } from "@/components/v2/Brand";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} aria-label={label} className="inline-flex size-11 items-center justify-center rounded-full text-ivory hover:bg-track">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
    </Link>
  );
}

export function SectionTitle({ id, children }: { id?: string; children: React.ReactNode }) {
  return <h2 id={id} className="text-[13px] font-semibold text-ink-2">{children}</h2>;
}

export function EmotionBadge({ id }: { id: string }) {
  return <span className="rounded-full border line bg-track px-2.5 py-0.5 text-xs text-ivory">{emotionLabel(id)}</span>;
}

/** 장면 단위 진도 — 한 줄 막대 */
export function SceneProgress({ total, current }: { total: number; current?: number | null }) {
  const pct = current ? Math.round((Math.min(current, total) / Math.max(total, 1)) * 100) : 0;
  return (
    <div className="h-[5px] w-full overflow-hidden rounded-full bg-track" role="img" aria-label={current ? `${total}개 장면 중 ${current}번째까지 읽음` : "진도 입력 안 함"}>
      <div className="h-full rounded-full bg-flame" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function BookCover({ title, url, className = "" }: { title: string; url?: string | null; className?: string }) {
  const w = /w-12/.test(className) ? 40 : /w-14/.test(className) ? 48 : 56;
  return <Cover title={title} url={url} width={w} />;
}

export const btnPrimary = "g-btn inline-flex h-12 items-center justify-center rounded-[18px] px-6 text-[15px] font-bold disabled:opacity-60";
export const btnSecondary = "glass inline-flex h-12 items-center justify-center rounded-[18px] px-6 text-[15px] font-semibold text-ivory";
export const btnSmall = "glass inline-flex min-h-9 items-center justify-center rounded-full px-3.5 text-[13px] text-ivory";
