"use client";
import { useState } from "react";

export function ShareButton() {
  const [msg, setMsg] = useState("");
  const share = async () => {
    const url = `${window.location.origin}/?utm_source=share`;
    const text = "같은 문장에 멈춘 사람을 비추는 불, 호롱 — 출시 소식 받기";
    try {
      if (navigator.share) { await navigator.share({ title: "호롱", text, url }); return; }
      await navigator.clipboard.writeText(url);
      setMsg("링크를 복사했어요");
    } catch {
      setMsg(url);
    }
  };
  return (
    <>
      <button type="button" onClick={share} className="h-[54px] rounded-full bg-flame text-base font-bold text-white shadow-glow-flame">같이 읽을 친구에게 알리기</button>
      {msg && <p role="status" className="-mt-2 text-center text-xs text-pink">{msg}</p>}
    </>
  );
}
