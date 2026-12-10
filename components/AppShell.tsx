"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { MockDeviceProvider, type DeviceProvider, type DeviceStatus } from "@/lib/device/provider";
import { Horong } from "@/components/Horong";
import type { HorongState } from "@/lib/constants";

// ------------------------------------------------------------ device context
type DeviceCtx = { device: DeviceProvider; status: DeviceStatus; lastEvent: string };
const Ctx = createContext<DeviceCtx | null>(null);
export function useDevice() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDevice outside AppShell");
  return v;
}

const TABS = [
  { href: "/home", label: "오늘", match: ["/home", "/resume"], d: "M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z" },
  { href: "/discover", label: "서가", match: ["/discover"], d: "M5 4h4v16H5zM11 4h3v16h-3zM16.5 5l3 .6-2.6 14.6-3-.6" },
  { href: "/connect", label: "불빛", match: ["/connect"], d: "M12 3c1.2 3.4 4.8 4.6 4.8 9.2a4.8 4.8 0 0 1-9.6 0c0-2.4 1.2-3.6 2.4-4.8 0 2.4 1.2 3.6 2.4 3.6 0-3.6-1.2-4.8 0-8z" },
  { href: "/settings", label: "내 호롱", match: ["/settings", "/library", "/device"], d: "M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5" },
];

// ------------------------------------------------------------ theme context
export type ThemeMode = "system" | "light" | "dark";
const ThemeCtx = createContext<{ theme: ThemeMode; setTheme: (t: ThemeMode) => void }>({ theme: "system", setTheme: () => {} });
export function useTheme() { return useContext(ThemeCtx); }

const NOTI_TEXT: Record<string, string> = {
  comment: "내 감상에 답글이 도착했어요",
  question: "머물렀던 장면에 새 질문이 도착했어요",
  reaction: "누군가 내 감상에 공감했어요",
  chat_request: "같은 장면의 독자가 30분 대화를 요청했어요",
  light: "친구가 불빛을 보냈어요",
  letter: "친구에게서 편지가 도착했어요",
  chat_open: "대화 요청이 수락됐어요",
  friend_request: "새 친구 요청이 있어요",
};

export function AppShell({
  children, userId, reduceMotion, lightNotifications, device: initial, theme: initialTheme = "system",
}: {
  children: React.ReactNode; userId: string; reduceMotion: boolean; lightNotifications: boolean; theme?: ThemeMode;
  device: { connected: boolean; brightness: number; focusMode: boolean; lightState: string } | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const providerRef = useRef<DeviceProvider | null>(null);
  if (!providerRef.current) {
    providerRef.current = new MockDeviceProvider(
      initial ? { connected: initial.connected, brightness: initial.brightness, focusMode: initial.focusMode, lightState: initial.lightState as HorongState } : undefined,
    );
  }
  const device = providerRef.current;
  const [status, setStatus] = useState(device.getDeviceStatus());
  const [lastEvent, setLastEvent] = useState("");
  const [toast, setToast] = useState<{ text: string; href: string } | null>(null);
  const [theme, setThemeState] = useState<ThemeMode>(initialTheme);
  useEffect(() => {
    try { const t = localStorage.getItem("hr-theme"); if (t === "light" || t === "dark" || t === "system") setThemeState(t); } catch {}
  }, []);
  const setTheme = (t: ThemeMode) => { setThemeState(t); try { localStorage.setItem("hr-theme", t); } catch {} };

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reduceMotion);
  }, [reduceMotion]);

  useEffect(() => device.subscribe((s, e) => { setStatus(s); setLastEvent(e.type); }), [device]);

  // 알림 실시간 수신 → 토스트 + (설정 시) 독서등 빛 반응
  useEffect(() => {
    const supabase = createClient();
    const ch = supabase
      .channel(`notifications:${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` }, (payload) => {
        const n = payload.new as { kind: string; book_id: string | null; scene_idx: number | null; ref_id: string | null };
        const href = n.kind === "chat_request" || n.kind === "friend_request" || n.kind === "light" || n.kind === "letter" ? "/connect" : n.kind === "chat_open" && n.ref_id ? `/chat/${n.ref_id}` : n.book_id ? `/resume/${n.book_id}` : "/home";
        setToast({ text: NOTI_TEXT[n.kind] ?? "새로운 이야기가 도착했어요", href });
        if (lightNotifications) device.signal(n.kind === "question" ? "question_arrived" : n.kind === "chat_open" ? "connected_reader" : "opinion_arrived");
        router.refresh();
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [userId, lightNotifications, device, router]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const ctx = useMemo(() => ({ device, status, lastEvent }), [device, status, lastEvent]);
  const themeCtx = useMemo(() => ({ theme, setTheme }), [theme]);
  const immersive = pathname.startsWith("/read") || pathname.startsWith("/chat") || pathname.startsWith("/books") || pathname.startsWith("/device");

  return (
    <ThemeCtx.Provider value={themeCtx}>
    <Ctx.Provider value={ctx}>
      <div className="hr-app" data-theme={theme}>
        <div className={`relative mx-auto min-h-dvh w-full max-w-[480px] ${immersive ? "" : "pb-28"}`}>{children}</div>
        {!immersive && (
          <nav aria-label="주요 메뉴" className="g-tab fixed inset-x-0 bottom-5 z-20 mx-auto flex h-16 w-[calc(100%-32px)] max-w-[448px] items-center rounded-full px-1.5">
            {TABS.map((t) => {
              const active = t.match.some((m) => pathname.startsWith(m));
              return (
                <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}
                  className={`flex h-full flex-1 flex-col items-center justify-center gap-1 text-[11px] ${active ? "font-bold text-flame" : "text-ink-3"}`}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={t.d} /></svg>
                  {t.label}
                </Link>
              );
            })}
          </nav>
        )}
        {toast && (
          <Link href={toast.href} role="status" onClick={() => setToast(null)}
            className="hr-fade-in g-solid fixed inset-x-4 top-4 z-30 mx-auto flex max-w-md items-center gap-3 rounded-[22px] px-4 py-3 text-sm">
            <Horong state="receive" size={28} />{toast.text}
          </Link>
        )}
      </div>
    </Ctx.Provider>
    </ThemeCtx.Provider>
  );
}
