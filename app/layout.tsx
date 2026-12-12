import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Pretendard (OFL-1.1) — 직관적이고 깔끔한 UI 서체
const pretendard = localFont({ src: "./fonts/PretendardVariable.woff2", weight: "45 920", display: "swap", variable: "--font-pretendard" });

export const metadata: Metadata = {
  title: { default: "호롱 — 같은 문장에 멈춘 사람을 비추는 불", template: "%s · 호롱" },
  description: "같은 책의 같은 장면에 머문 다른 독자의 감정과 질문을 발견하고, 자신의 속도로 읽는 소셜 리딩 서비스.",
};

export const viewport: Viewport = { themeColor: "#151326", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5V95RF5W" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
      </head>
      <body className="min-h-dvh bg-night text-ivory">{children}</body>
    </html>
  );
}
