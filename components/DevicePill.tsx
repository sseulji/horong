"use client";
import Link from "next/link";
import { useDevice } from "@/components/AppShell";

export function DevicePill() {
  const { status } = useDevice();
  return (
    <Link href="/device" className="glass inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold">
      <span className="size-2 rounded-full" style={{ background: status.connected ? "#7954D8" : "#B5B0C2", boxShadow: status.connected ? "0 0 8px #7954D8" : "none" }} />
      독서등
    </Link>
  );
}
