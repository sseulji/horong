"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./preview.module.css";

const screens = [
  ["장면 남기기", "마음에 남은 문장을 앱에 남겨요. 독서등이 없어도 이북으로 바로 감상을 나눌 수 있어요.", "img02W062.png"],
  ["같은 장면 만나기", "읽다 멈춘 문장에 다른 독자들이 남긴 불씨가 떠요. 같은 장면에서 무엇을 느꼈는지 바로 만나요.", "img02W063.png"],
  ["감상잇기", "마음이 닿은 감상에 공감하고 답글을 달아요. 더 이야기하고 싶으면 30분 대화로 이어져요.", "img02W064.png"],
];

const SLIDE_INTERVAL = 3000;

function scrollToSlide(list: HTMLOListElement, index: number) {
  const slide = list.children[index] as HTMLElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  list.scrollTo({ left: slide.offsetLeft, behavior: reducedMotion ? "instant" : "smooth" });
}

export function AppGallery() {
  const track = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [touching, setTouching] = useState(false);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.25), { threshold: 0.25 });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const list = track.current;
    if (!list || !visible || paused || touching) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (document.hidden || reducedMotion.matches || list.matches(":focus-visible")) return;
      scrollToSlide(list, (active + 1) % screens.length);
    }, SLIDE_INTERVAL);
    return () => window.clearInterval(timer);
  }, [active, paused, touching, visible]);

  function updateActive() {
    const list = track.current;
    const next = list?.children[1] as HTMLElement | undefined;
    if (!list || !next?.offsetLeft) return;
    const index = Math.round(list.scrollLeft / next.offsetLeft);
    setActive(Math.min(screens.length - 1, Math.max(0, index)));
  }

  return (
    <>
      <ol ref={track} className={styles.gallery} onScroll={updateActive} aria-label="앱 화면 미리보기" tabIndex={0}
        onPointerDown={() => setTouching(true)} onPointerUp={() => setTouching(false)}
        onPointerCancel={() => setTouching(false)} onPointerLeave={() => setTouching(false)}>
        {screens.map(([title, description, src], index) => (
          <li key={title}>
            <img src={`/figma/${src}`} width="780" height="1688" alt={`${title} 앱 화면`} loading="lazy" />
            <span className={styles.number}>0{index + 1}</span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <div className={styles.dots}>
        {screens.map(([title], index) => (
          <button key={title} type="button" aria-label={title} aria-current={index === active ? "true" : undefined}
            onClick={() => { if (track.current) scrollToSlide(track.current, index); }}>
            <img src={`/figma/imgVector${index === active ? 34 : 35}.svg`} alt="" />
          </button>
        ))}
        <button type="button" className={styles.galleryPlayback} onClick={() => setPaused(!paused)}>
          {paused ? "자동 넘김 재생" : "자동 넘김 일시정지"}
        </button>
      </div>
    </>
  );
}
