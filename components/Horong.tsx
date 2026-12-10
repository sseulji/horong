import { HORONG_LABEL, type HorongState } from "@/lib/constants";

/**
 * 호롱 캐릭터 — 새 캐릭터 시트(Glass UI)에서 분리한 투명 PNG.
 *   idle: 기본 · remember: 기뻐요 · connect: 감동 · receive: 신나요 · focus: 집중 · sleep: 잠듦
 * 모션은 .hr-float (globals.css) — Reduce Motion 설정 시 정지.
 */
const SRC: Record<HorongState, string> = {
  idle: "/horong/v2/main.png", remember: "/horong/v2/happy.png", connect: "/horong/v2/moved.png",
  receive: "/horong/v2/excited.png", focus: "/horong/v2/focus.png", sleep: "/horong/v2/sleep.png",
};

export function Horong({ state = "idle", size = 120, showLabel = false, className = "" }: { state?: HorongState; size?: number; showLabel?: boolean; className?: string }) {
  const floating = state !== "focus" && state !== "sleep";
  const h = state === "sleep" ? Math.round(size * 0.62) : Math.round(size * 1.2);
  return (
    <span className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <span role="img" aria-label={`호롱 — ${HORONG_LABEL[state]}`} className={floating ? "hr-float block" : "block"} style={{ width: size, height: h }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SRC[state]} alt="" width={size} height={h} draggable={false}
          className="block h-full w-full select-none object-contain"
          style={{ filter: "drop-shadow(0 10px 20px rgba(121,84,216,0.35))" }} />
      </span>
      {/* 빛만으로 상태를 전달하지 않는다 (PRD 11.4) */}
      {showLabel && <span className="text-xs text-ink-3">{HORONG_LABEL[state]}</span>}
    </span>
  );
}
