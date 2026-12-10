"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { Horong } from "@/components/Horong";
import { BackLink } from "@/components/ui";
import { useDevice } from "@/components/AppShell";
import { saveDevice, saveLampLight } from "@/lib/actions";
import { HORONG_LABEL, HORONG_STATES, type HorongState } from "@/lib/constants";

type Preset = "night" | "day" | "sleep" | "custom";
const PRESETS: { k: Preset; label: string; desc: string; b: number; t: number }[] = [
  { k: "night", label: "밤 독서", desc: "따뜻하고 낮게", b: 65, t: 3200 },
  { k: "day", label: "낮 집중", desc: "하얗고 밝게", b: 90, t: 5200 },
  { k: "sleep", label: "잠들기 전", desc: "아주 낮게 · 천천히 꺼짐", b: 25, t: 2400 },
  { k: "custom", label: "내 설정", desc: "직접 맞춘 빛", b: 60, t: 3800 },
];
const EVENTS = [
  { type: "question_arrived", label: "불씨 도착", desc: "작은 빛이 두 번 깜빡여요" },
  { type: "opinion_arrived", label: "답글 도착", desc: "은은하게 밝아졌다 돌아와요" },
  { type: "connected_reader", label: "같은 장면 독자", desc: "두 빛이 만나듯 천천히 퍼져요" },
] as const;

/** 색온도(K) → RGB (Tanner Helland 근사) */
function kelvin(k: number) {
  const t = k / 100; let r, g, b;
  if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; }
  else { r = 329.7 * Math.pow(t - 60, -0.1332); g = 288.12 * Math.pow(t - 60, -0.0755); b = 255; }
  const c = (x: number) => Math.max(0, Math.min(255, Math.round(x)));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
}

export function DeviceSimulator({ initialTemp, initialPreset }: { initialTemp: number; initialPreset: Preset }) {
  const { device, status } = useDevice();
  const [tab, setTab] = useState<"light" | "alert" | "gesture" | "device">("light");
  const [temp, setTemp] = useState(initialTemp);
  const [preset, setPreset] = useState<Preset>(initialPreset);
  const [message, setMessage] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = (event: string, payload: Record<string, unknown> = {}) => {
    const s = device.getDeviceStatus();
    start(() => saveDevice({ connected: s.connected, brightness: s.brightness, focusMode: s.focusMode, lightState: s.lightState }, event, payload));
    setLog((l) => [`${new Date().toLocaleTimeString("ko-KR")} · ${event}`, ...l].slice(0, 6));
  };
  const persistLight = (t: number, p: Preset) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { start(() => saveLampLight(t, p)); persist("light", { temp: t, preset: p }); }, 400);
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const on = status.connected;
  const color = kelvin(temp);
  const glow = on ? 0.25 + (status.brightness / 100) * 0.75 : 0.08;

  return (
    <main className="flex min-h-dvh flex-col gap-3.5 px-[18px] pb-10 pt-3">
      <header className="flex items-center gap-1">
        <BackLink href="/settings" label="내 호롱으로" />
        <h1 className="flex-1 text-[18px] font-extrabold">내 호롱</h1>
        <button type="button" onClick={async () => { await device.connect(); setMessage("독서등을 찾아 연결했어요"); persist("connect"); }} className="glass rounded-full px-3 py-1.5 text-xs font-semibold">독서등 찾기</button>
      </header>

      <section className="relative flex items-center gap-4 overflow-hidden rounded-[26px] p-4 text-white shadow-[0_14px_34px_rgb(50_34_79/0.3)]" style={{ background: "linear-gradient(140deg,#8C6AE2,#5F3EB8 60%,#32224F)" }}>
        <div className="relative flex size-[108px] shrink-0 items-center justify-center rounded-full" style={{ background: `radial-gradient(circle, ${color} 0%, transparent 68%)`, opacity: 0.35 + glow * 0.65 }}>
          <Horong state={on ? status.lightState : "sleep"} size={58} />
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <b className="text-[17px]">{PRESETS.find((p) => p.k === preset)?.label} · {on ? status.brightness : 0}%</b>
          <span className="text-xs text-white/75">{temp}K · {on ? `배터리 ${status.battery}%` : "연결 안 됨"}</span>
          <span className="text-xs text-white/75">{HORONG_LABEL[on ? status.lightState : "sleep"]}</span>
        </div>
        <button type="button" aria-pressed={on} onClick={async () => { if (on) await device.disconnect(); else await device.connect(); persist(on ? "disconnect" : "connect"); }}
          className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-white/80 bg-white/20 text-xs font-bold">{on ? "끄기" : "켜기"}</button>
      </section>
      <p aria-live="polite" className="min-h-4 text-center text-xs font-semibold text-flame">{message}</p>

      <nav aria-label="독서등 설정" className="g-seg grid grid-cols-4">
        {([["light", "조명"], ["alert", "빛 알림"], ["gesture", "제스처"], ["device", "기기"]] as const).map(([k, l]) => (
          <button key={k} type="button" aria-selected={tab === k} onClick={() => setTab(k)} className="h-9 text-[13px] text-ink-2">{l}</button>
        ))}
      </nav>

      {tab === "light" && (
        <fieldset disabled={!on} className="flex flex-col gap-4 disabled:opacity-50">
          <legend className="mb-2 text-[13px] font-semibold text-ink-2">읽는 때에 맞춘 빛</legend>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((p) => (
              <button key={p.k} type="button" aria-pressed={preset === p.k}
                onClick={async () => { setPreset(p.k); setTemp(p.t); await device.setBrightness(p.b); persistLight(p.t, p.k); }}
                className={`flex min-h-[62px] flex-col justify-center gap-0.5 rounded-[18px] px-3 text-left ${preset === p.k ? "g-btn" : "glass"}`}>
                <b className="text-[13px]">{p.label}</b><span className="text-[11px] opacity-75">{p.desc}</span>
              </button>
            ))}
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between text-xs text-ink-2"><span>밝기</span><span className="text-ink-3">{status.brightness}%</span></span>
            <input type="range" min={0} max={100} value={status.brightness} className="hr-range" aria-label="밝기"
              style={{ ["--track-bg" as string]: "linear-gradient(90deg,#DCD2FA,#9C80E8 55%,#7954D8)", ["--thumb" as string]: "#7954D8" }}
              onChange={async (e) => { await device.setBrightness(Number(e.target.value)); setPreset("custom"); persistLight(temp, "custom"); }} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="flex justify-between text-xs text-ink-2"><span>빛 색 (따뜻하게 ↔ 하얗게)</span><span className="text-ink-3">{temp}K</span></span>
            <input type="range" min={2200} max={6400} step={50} value={temp} className="hr-range" aria-label="빛 색"
              style={{ ["--track-bg" as string]: "linear-gradient(90deg,#FF8A2A,#FFA552 12%,#FFBE7E 26%,#FFD3A6 40%,#FFE4C8 55%,#FFF1E2 70%,#FFF9F4 82%,#F2F4FF)", ["--thumb" as string]: color }}
              onChange={(e) => { const t = Number(e.target.value); setTemp(t); setPreset("custom"); persistLight(t, "custom"); }} />
            <span className="flex justify-between text-[10px] text-ink-3"><span>2200K 촛불</span><span>3500K 전구</span><span>5000K 햇빛</span><span>6400K 흐린 낮</span></span>
          </label>
          <button type="button" role="switch" aria-checked={status.focusMode}
            onClick={async () => { await device.setFocusMode(!status.focusMode); persist("focus", { on: !status.focusMode }); }}
            className="flex min-h-[56px] items-center justify-between border-y line text-left text-sm">
            <span className="flex flex-col"><span>집중 모드</span><span className="text-[11px] text-ink-3">조명은 유지하고 빛 알림은 모아 두어요</span></span>
            <span className={`flex h-7 w-12 items-center rounded-full p-[3px] ${status.focusMode ? "justify-end bg-flame" : "justify-start bg-track"}`}><span className="size-[22px] rounded-full bg-white shadow" /></span>
          </button>
        </fieldset>
      )}

      {tab === "alert" && (
        <section className="flex flex-col gap-2.5">
          <p className="g-soft rounded-[16px] px-3.5 py-2.5 text-xs leading-relaxed text-ink-2">휴대폰을 보지 않아도 빛의 모양으로 알 수 있어요. 눌러서 독서등에 미리 보여 주세요.</p>
          {EVENTS.map((ev) => (
            <button key={ev.type} type="button" disabled={!on}
              onClick={() => { const lit = device.signal(ev.type); setMessage(lit ? ev.desc : "집중 모드라 빛 반응을 미뤘어요 · 앱에 쌓아 둘게요"); persist(ev.type, { lit }); }}
              className="glass flex min-h-[58px] items-center gap-3 rounded-[20px] px-4 text-left disabled:opacity-50">
              <span className="flex flex-1 flex-col"><b className="text-sm">{ev.label}</b><span className="text-[11px] text-ink-3">{ev.desc}</span></span><span className="text-flame">▶</span>
            </button>
          ))}
        </section>
      )}

      {tab === "gesture" && (
        <section className="flex flex-col gap-2.5">
          <div className="glass flex flex-col gap-2 rounded-[22px] p-4">
            <b className="text-sm">가리키고 멈추면, 그 줄을 기록해요</b>
            <p className="text-[13px] leading-relaxed text-ink-2">종이책 위 문장을 손가락으로 가리키고 잠깐 멈추면, 독서등 카메라가 그 줄을 찍어 앱의 구절 기록으로 보내요. 지금은 시뮬레이션으로 체험할 수 있어요.</p>
          </div>
          <button type="button" disabled={!on} onClick={async () => { await device.setLightState("remember"); setMessage("가리킨 줄을 찍었어요 · 구절 기록에서 확인해요"); persist("gesture_capture"); setTimeout(() => device.setLightState("idle"), 2400); }}
            className="g-btn h-12 rounded-[18px] text-[15px] font-bold disabled:opacity-50">가리키고 멈춰 보기</button>
        </section>
      )}

      {tab === "device" && (
        <section className="flex flex-col gap-3">
          <div className="flex min-h-[52px] items-center border-b line text-sm"><span className="flex-1">연결 상태</span><span className="text-xs text-ink-3">{on ? `가상 독서등 · 배터리 ${status.battery}% · ${status.firmware}` : "연결 해제됨"}</span></div>
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-ink-2">캐릭터 빛 상태</span>
            <div className="grid grid-cols-3 gap-1.5">
              {HORONG_STATES.map((s: HorongState) => (
                <button key={s} type="button" disabled={!on} aria-pressed={status.lightState === s}
                  onClick={async () => { await device.setLightState(s); persist("light_state", { value: s }); }}
                  className={`h-10 rounded-full text-xs ${status.lightState === s ? "g-btn font-bold" : "glass"} disabled:opacity-50`}>{HORONG_LABEL[s]}</button>
              ))}
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-3">실물 독서등은 아직 연결하지 않아요. 가상 기기가 같은 상태 변화를 보여 주고, 상태는 내 계정에 저장돼요. 독서등이 없어도 앱의 모든 기능을 쓸 수 있어요.</p>
          {!!log.length && <section aria-label="최근 이벤트" className="g-soft rounded-[16px] px-4 py-3 font-mono text-[11px] leading-6 text-ink-3">{log.map((l, i) => <p key={i}>{l}</p>)}</section>}
        </section>
      )}
    </main>
  );
}
