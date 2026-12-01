import Link from "next/link";
import { Horong } from "@/components/Horong";

const LAUNCH = process.env.NEXT_PUBLIC_LAUNCH_LABEL || "곧 출시";

const STEPS = [
  { state: "remember" as const, title: "멈춘 장면을 기록해요", body: "구절을 옮기거나 장면을 한 줄로 설명하고, 그때의 감정을 골라요. 밑줄은 긋지 않아도 돼요." },
  { state: "connect" as const, title: "같은 장면의 마음을 발견해요", body: "같은 문장에 머문 다른 독자의 감상과 질문을 봐요. 아직 읽지 않은 장면은 가려져요." },
  { state: "receive" as const, title: "빛이 다시 책으로 불러요", body: "내 장면에 새 질문이 도착하면 호롱이 밝아져요. 의무가 아니라 궁금해서 다시 펼치게 돼요." },
];

const FAQ = [
  ["베타테스터와 출시 알림은 뭐가 다른가요?", "베타테스터는 출시 전에 앱을 먼저 써보고 의견을 주시는 분이에요. 출시 알림은 정식 출시 소식만 이메일로 받아요."],
  ["독서등이 꼭 있어야 하나요?", "아니요. 모든 기능은 앱만으로 쓸 수 있어요. 독서등은 빛으로 알림을 받고 싶은 분을 위한 선택이에요."],
  ["내 독서 기록은 공개되나요?", "독서 진도는 기본 비공개예요. 감상은 남길 때마다 나만 보기·친구·모든 독자 중에서 골라요."],
];

export function Landing({ ctaHref, hasEntry, canceled }: { ctaHref: string; hasEntry: boolean; canceled?: boolean }) {
  const primary = "inline-flex h-14 items-center justify-center rounded-full bg-flame px-7 text-[17px] font-bold text-white shadow-glow-flame";
  const secondary = "inline-flex h-14 items-center justify-center rounded-full border border-lavender/45 px-7 text-[17px] font-semibold text-ivory hover:bg-white/5";

  return (
    <div className="min-h-dvh bg-night pb-40 text-ivory md:pb-0">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-6 md:py-5">
        <span className="text-[22px] font-extrabold tracking-tight">호롱</span>
        <nav aria-label="랜딩" className="flex items-center gap-1.5 md:gap-2">
          <a href="#how" className="hidden min-h-11 items-center px-3 text-[15px] text-ink-2 md:inline-flex">어떻게 쓰나요</a>
          <a href="#faq" className="hidden min-h-11 items-center px-3 text-[15px] text-ink-2 md:inline-flex">자주 묻는 질문</a>
          {hasEntry && <Link href="/join/done" className="inline-flex min-h-11 items-center px-3 text-sm text-ink-2">내 신청</Link>}
          <Link href={ctaHref} className="hidden min-h-11 items-center rounded-full bg-flame px-4 text-[15px] font-bold text-white md:inline-flex">출시 소식 받기</Link>
        </nav>
      </header>

      {canceled && <p role="status" className="mx-auto max-w-6xl px-5 text-sm text-pink md:px-6">신청을 취소하고 남긴 정보를 삭제했어요.</p>}
      <section className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-8 px-5 pb-14 pt-4 md:flex-row md:gap-12 md:px-6 md:pb-20 md:pt-12">
        <div className="flex min-w-0 flex-1 flex-col items-center gap-5 text-center md:items-start md:text-left">
          <span className="rounded-full bg-pink/15 px-3.5 py-2 text-sm font-bold text-pink">베타테스터 모집 중 · {LAUNCH}</span>
          <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.035em] md:text-6xl md:leading-[1.15]">같은 문장에 멈춘 사람을<br />비추는 불, 호롱</h1>
          <p className="max-w-xl text-[15px] leading-relaxed text-ink-2 md:text-[19px]">모임에 나가지 않아도, 말을 걸지 않아도, 책에 흔적을 남기지 않아도. 내가 멈춘 장면에 머물렀던 다른 독자의 감정과 질문을 발견하고, 각자의 속도로 함께 읽어요.</p>
          <div className="hidden flex-wrap gap-2.5 md:flex">
            <Link href={`${ctaHref}${ctaHref.includes("?") ? "&" : "?"}want=notify`} className={primary}>출시 소식 받기</Link>
            <Link href={`${ctaHref}${ctaHref.includes("?") ? "&" : "?"}want=beta`} className={secondary}>베타테스터 신청하기</Link>
          </div>
        </div>
        <div className="flex flex-1 justify-center rounded-[32px] bg-[radial-gradient(60%_60%_at_50%_45%,rgba(104,100,199,0.4),rgba(21,19,38,0))] p-4 md:p-6">
          <span className="hidden md:block"><Horong state="idle" size={260} /></span>
          <span className="md:hidden"><Horong state="idle" size={150} /></span>
        </div>
      </section>

      <section id="how" className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:px-6 md:py-14">
        <h2 className="text-2xl font-extrabold tracking-[-0.03em] md:text-4xl">책을 읽다 멈춘 순간, 호롱이 비춰요</h2>
        <div className="grid gap-3 md:grid-cols-3 md:gap-4">
          {STEPS.map((s, i) => (
            <article key={s.title} className="flex items-center gap-4 rounded-[20px] bg-surface-1 p-4 md:flex-col md:items-start md:gap-3 md:rounded-3xl md:p-6">
              <Horong state={s.state} size={56} />
              <div className="flex flex-col gap-1.5">
                <h3 className="text-base font-bold md:text-lg">{i + 1}. {s.title}</h3>
                <p className="text-sm leading-relaxed text-ink-2 md:text-base">{s.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:gap-10 md:px-6 md:py-14">
        <div className="flex flex-1 justify-center gap-3 rounded-[28px] bg-surface-1 p-6 md:p-8">
          <Horong state="focus" size={100} />
          <Horong state="receive" size={100} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <span className="text-sm font-bold text-blue">함께 준비 중 · 스마트 독서등</span>
          <h2 className="text-2xl font-extrabold tracking-[-0.03em] md:text-4xl">휴대폰을 보지 않아도,<br />빛으로 알 수 있게</h2>
          <p className="text-[15px] leading-relaxed text-ink-2 md:text-[17px]">책에 꽂는 클립형 독서등 ‘호롱의 빛’. 질문이 오면 작게 밝아지고, 집중 모드에선 조용히 조명만 켜 둬요. 앱만으로도 모든 기능을 쓸 수 있어요.</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-6 md:px-6">
        <div className="flex flex-col gap-2 rounded-[20px] bg-surface-1 p-5">
          <span className="text-xs font-semibold text-lavender">베타테스터가 되면</span>
          <ul className="flex flex-col gap-1 text-sm leading-relaxed text-[#D9D4F2] md:text-base">
            <li>· 정식 출시 전에 호롱을 먼저 써볼 수 있어요</li>
            <li>· 만드는 사람들에게 의견을 직접 전할 수 있어요</li>
          </ul>
        </div>
      </section>

      <section id="faq" className="mx-auto flex max-w-3xl flex-col gap-3 px-5 py-10 md:px-6 md:py-14">
        <h2 className="mb-2 text-2xl font-extrabold tracking-[-0.03em] md:text-4xl">자주 묻는 질문</h2>
        {FAQ.map(([q, a]) => (
          <details key={q} className="rounded-[18px] bg-surface-1 px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
            <summary className="cursor-pointer list-none text-[15px] font-bold md:text-[17px]">{q}</summary>
            <p className="mt-3 text-sm leading-relaxed text-ink-2 md:text-base">{a}</p>
          </details>
        ))}
      </section>

      <section className="mx-auto hidden max-w-6xl px-6 pb-16 pt-6 md:block">
        <div className="flex flex-col items-center gap-5 rounded-[32px] bg-[radial-gradient(80%_120%_at_50%_0%,rgba(104,100,199,0.45),#1D1A36)] px-6 py-12 text-center">
          <Horong state="idle" size={96} />
          <h2 className="text-4xl font-extrabold tracking-[-0.03em]">호롱의 첫 불빛을 함께 켜 주세요</h2>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link href={`${ctaHref}${ctaHref.includes("?") ? "&" : "?"}want=notify`} className={primary}>출시 소식 받기</Link>
            <Link href={`${ctaHref}${ctaHref.includes("?") ? "&" : "?"}want=beta`} className={secondary}>베타테스터 신청하기</Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 border-t line px-5 pb-10 pt-6 text-[13px] text-ink-3 md:px-6">
        <span>© 호롱 HORONG</span>
        <span>마켓 테스트 진행 중 · 수집한 정보는 출시 안내와 서비스 개선에만 사용해요</span>
      </footer>

      {/* 모바일 하단 고정 CTA */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex flex-col gap-2 bg-gradient-to-b from-night/0 via-night to-night px-5 pb-7 pt-5 md:hidden">
        <Link href={`${ctaHref}${ctaHref.includes("?") ? "&" : "?"}want=notify`} className={`${primary} h-[54px] text-base`}>출시 소식 받기</Link>
        <Link href={`${ctaHref}${ctaHref.includes("?") ? "&" : "?"}want=beta`} className={`${secondary} h-12 text-[15px]`}>베타테스터 신청하기</Link>
      </div>
    </div>
  );
}
