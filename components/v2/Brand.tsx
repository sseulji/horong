import { avatarSrc, coverSrc } from "@/lib/design/generators";

/** horong 가로형 로고 — 색은 currentColor(.hr-logo → --logo) */
export function Logo({ height = 26, className = "" }: { height?: number; className?: string }) {
  const w = Math.round((540 * height) / 129);
  return (
    <span role="img" aria-label="호롱" className={`hr-logo inline-flex ${className}`}>
      <svg width={w} height={height} viewBox="0 0 540 129" fill="none" aria-hidden="true">
        <path d="M60.08 11.73C68.29 34.01 48.35 46.91 36.63 60.98 22.55 77.4 22.55 94.99 35.45 106.72 20.21 100.85 9.65 87.95 9.65 70.36 9.65 49.25 24.9 36.35 40.15 26.97 50.7 19.94 56.56 16.42 60.08 11.73Z" fill="currentColor" />
        <path fillRule="evenodd" clipRule="evenodd" d="M70.64 29.32C96.44 43.39 108.16 59.81 108.16 78.57 108.16 102.03 90.57 116.1 68.29 116.1 50.7 116.1 38.97 106.72 38.97 92.65 38.97 77.4 53.05 65.67 65.95 55.12 74.15 48.08 77.67 38.7 70.64 29.32ZM70.64 70.36C55.39 80.92 50.7 87.95 50.7 93.82 50.7 102.03 58.91 107.89 69.46 107.89 81.19 107.89 90.57 99.68 90.57 89.13 90.57 80.92 84.71 73.88 77.67 69.19 75.33 68.02 72.98 68.02 70.64 70.36Z" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="12.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M150.38 15.25V84.44M150.38 53.95C150.38 38.7 162.11 29.32 175.01 29.32 190.25 29.32 196.12 41.05 196.12 53.95V84.44" />
          <path d="M237.16 29.32C218.4 29.32 206.67 42.22 206.67 57.46 206.67 73.88 218.4 86.78 237.16 86.78 254.75 86.78 266.48 73.88 266.48 57.46 266.48 42.22 254.75 29.32 237.16 29.32Z" />
          <path d="M281.73 84.44V31.66M281.73 50.43C285.25 36.35 295.8 29.32 309.87 30.49" />
          <path d="M350.92 29.32C332.15 29.32 320.43 42.22 320.43 57.46 320.43 73.88 332.15 86.78 350.92 86.78 368.51 86.78 380.24 73.88 380.24 57.46 380.24 42.22 368.51 29.32 350.92 29.32Z" />
          <path d="M395.48 84.44V31.66M395.48 53.95C395.48 38.7 407.21 29.32 421.28 29.32 437.7 29.32 444.74 41.05 444.74 56.29V84.44" />
          <path d="M515.1 32.84V80.92C515.1 103.2 503.37 116.1 482.26 116.1 470.54 116.1 461.15 111.41 456.46 105.55M515.1 57.46C515.1 42.22 503.37 29.32 485.78 29.32 468.19 29.32 456.46 42.22 456.46 57.46 456.46 72.71 468.19 85.61 485.78 85.61 503.37 85.61 515.1 72.71 515.1 57.46Z" />
        </g>
      </svg>
    </span>
  );
}

export function Avatar({ name, size = 28, className = "" }: { name: string; size?: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={avatarSrc(name)} alt="" width={size} height={size} className={`shrink-0 rounded-full bg-soft-glow ${className}`} style={{ width: size, height: size }} />;
}

/** 책 표지 — 실제 표지 URL이 있으면 쓰고, 없으면 2:3 비율 자체 표지를 그린다 */
export function Cover({ title, author, url, width = 48, className = "" }: { title: string; author?: string; url?: string | null; width?: number; className?: string }) {
  const h = Math.round(width * 1.5);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url || coverSrc(title, author)} alt="" width={width} height={h}
      className={`shrink-0 rounded-[4px_8px_8px_4px] object-cover shadow-[0_8px_18px_rgb(23_21_27/0.22),0_1px_3px_rgb(23_21_27/0.2)] ${className}`}
      style={{ width, height: h }} />
  );
}

export function CoverFill({ title, author, url }: { title: string; author?: string; url?: string | null }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url || coverSrc(title, author)} alt="" className="aspect-[2/3] w-full rounded-[4px_8px_8px_4px] object-cover shadow-[0_8px_18px_rgb(23_21_27/0.22),0_1px_3px_rgb(23_21_27/0.2)]" />
  );
}

export function Kicker({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <h2 className="text-[13px] font-semibold text-ink-2">{children}</h2>
      <span className="flex-1" />
      {right && <span className="text-xs text-ink-3">{right}</span>}
    </div>
  );
}
