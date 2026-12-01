import { HORONG_LABEL, type HorongState } from "@/lib/constants";

/**
 * 호롱 캐릭터 — 캐릭터 시트(참고 이미지)에서 상태별로 분리한 투명 PNG를 사용한다.
 *   idle: 정면 · remember: 기억하기 · connect: 연결하기 · receive: 밝아지기 · focus: 집중 · sleep: 졸림
 * 모션은 .hr-float (globals.css) — Reduce Motion 설정 시 정지.
 */
export function Horong({ state = "idle", size = 120, showLabel = false, className = "" }: { state?: HorongState; size?: number; showLabel?: boolean; className?: string }) {
  const floating = state === "idle" || state === "connect" || state === "remember" || state === "receive";
  const h = Math.round(size * 1.25);
  const filter =
    state === "receive"
      ? "drop-shadow(0 0 14px rgba(224,184,242,0.55)) brightness(1.08)"
      : "drop-shadow(0 0 10px rgba(134,120,240,0.35))";

  return (
    <span className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <span role="img" aria-label={`호롱 — ${HORONG_LABEL[state]}`} className={floating ? "hr-float block" : "block"} style={{ width: size, height: h }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/horong/${state}.png`}
          alt=""
          width={size}
          height={h}
          draggable={false}
          className="block h-full w-full select-none object-contain"
          style={{ filter, opacity: state === "sleep" ? 0.85 : state === "focus" ? 0.9 : 1 }}
        />
      </span>
      {/* 빛만으로 상태를 전달하지 않는다 (PRD 11.4) */}
      {showLabel && <span className="text-xs text-ink-3">{HORONG_LABEL[state]}</span>}
    </span>
  );
}
