"use client";
import { useEffect } from "react";

/**
 * 모든 버튼·링크 터치 피드백: 누른 지점에서 퍼지는 빛(ripple) + 살짝 눌렸다 튀어오르는 팝.
 * reduce-motion 환경에서는 ripple 대신 짧은 하이라이트만 보여 준다.
 */
const SELECTOR = 'button, a[href], [role="button"], [role="tab"], [role="switch"], [role="option"], label:has(> input[type="radio"]), label:has(> input[type="checkbox"]), summary';

export function TapFeedback() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const el = (e.target as Element | null)?.closest<HTMLElement>(SELECTOR);
      if (!el || el.matches(":disabled, [aria-disabled='true']") || el.closest("[data-no-tap]")) return;
      const r = el.getBoundingClientRect();
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      const wrap = document.createElement("span");
      wrap.className = "hr-ripple-wrap";
      const dot = document.createElement("span");
      dot.className = reduce.matches ? "hr-ripple hr-ripple-still" : "hr-ripple";
      const size = Math.max(r.width, r.height) * 2.2;
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.clientX - r.left - size / 2}px`;
      dot.style.top = `${e.clientY - r.top - size / 2}px`;
      wrap.appendChild(dot);
      el.appendChild(wrap);
      el.classList.remove("hr-pop");
      void el.offsetWidth;
      el.classList.add("hr-pop");
      const done = () => { wrap.remove(); el.classList.remove("hr-pop"); };
      setTimeout(done, 620);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
  return null;
}
