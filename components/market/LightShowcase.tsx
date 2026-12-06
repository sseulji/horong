import Image from "next/image";
import Link from "next/link";

const DETAILS = [
  { img: "/light/detail-shell.jpg", alt: "반투명 외장과 발광 눈 디테일", title: "빛으로 말하는 호롱", body: "새 질문·의견이 도착하면 눈과 몸이 은은하게 밝아져요. 휴대폰을 보지 않아도 알 수 있어요." },
  { img: "/light/detail-led.jpg", alt: "확산 LED 디테일", title: "눈이 편안한 빛", body: "확산 커버를 거친 웜 화이트 LED가 페이지만 고르게 비춰요. 집중 모드에선 알림 없이 조명만." },
  { img: "/light/detail-neck.jpg", alt: "플렉시블 넥 디테일", title: "자유로운 각도", body: "플렉시블 넥으로 읽는 자세에 맞게 빛의 방향을 바꿔요." },
  { img: "/light/detail-clip.jpg", alt: "클립 디테일", title: "어떤 책에도 단단히", body: "얇은 문고본부터 두꺼운 양장본까지 클립으로 고정해요." },
];
const SPECS = [
  ["헤드", "Ø60 × 68", "mm"],
  ["전체 높이", "240", "mm"],
  ["충전", "USB-C", ""],
];
const COLORS = [
  ["라벤더 퍼플", "#B8A9E8"],
  ["크림 아이보리", "#F1E6D8"],
  ["딥 네이비", "#3E4475"],
];

export function LightShowcase({ ctaHref }: { ctaHref: string }) {
  return (
    <section id="light" className="mx-auto flex max-w-6xl scroll-mt-4 flex-col gap-5 px-5 py-12 md:gap-7 md:px-6 md:py-18">
      <div className="flex flex-col items-center gap-2.5 text-center md:gap-3">
        <span className="text-xs font-bold text-blue md:text-sm">호롱의 빛 · 종이책을 위한 스마트 독서등</span>
        <h2 className="text-[22px] font-extrabold leading-snug tracking-[-0.03em] md:text-5xl md:leading-tight">책 위의 한 쪽을,<br />또 다른 독서로 잇는 빛</h2>
        <p className="max-w-xl text-sm leading-relaxed text-ink-2 md:text-lg">책에 꽂아 두면 눈이 편안한 빛으로 페이지를 비추고, 같은 장면에 질문이 도착하면 호롱이 조용히 밝아져요.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        <figure className="relative flex h-[340px] items-end justify-center overflow-hidden rounded-3xl bg-[radial-gradient(55%_45%_at_58%_40%,rgba(184,169,232,0.28),rgba(21,19,38,0))] pb-3 md:h-[520px] md:rounded-[32px] md:pb-6">
          <Image src="/light/lamp.png" alt="클립형 호롱 독서등 제품 사진 — 라벤더 퍼플" width={593} height={880} className="h-[300px] w-auto md:h-[460px]" priority={false} />
          <figcaption className="absolute left-4 top-3.5 flex flex-col gap-0.5 md:left-7 md:top-6 md:gap-1">
            <span className="text-[11px] font-bold text-[#B8A9E8] md:text-[13px]">Lavender Purple</span>
            <span className="text-[17px] font-extrabold tracking-tight md:text-[22px]">호롱 독서등</span>
          </figcaption>
        </figure>
        <div className="grid gap-3 md:grid-rows-[1fr_auto] md:gap-4">
          <figure className="relative h-[210px] overflow-hidden rounded-3xl bg-[#1A1410] md:h-auto md:min-h-[300px] md:rounded-[32px]">
            <Image src="/light/usecase.jpg" alt="밤에 펼친 책 위를 비추는 호롱 독서등" fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-gradient-to-b from-[rgba(20,14,10,0)] to-[rgba(20,14,10,0.85)] px-4 pb-3.5 pt-9 md:gap-1 md:px-6 md:pb-5 md:pt-12">
              <span className="text-base font-extrabold text-[#FFF6EE] md:text-xl">밤의 독서에 맞춘 웜 화이트</span>
              <span className="text-xs text-[#E9DCCF] md:text-sm">눈부심을 줄인 확산 LED로 오래 읽어도 편안하게</span>
            </figcaption>
          </figure>
          <dl className="grid grid-cols-3 gap-2 md:gap-2.5">
            {SPECS.map(([k, v, u]) => (
              <div key={k} className="rounded-2xl bg-surface-1 p-3 md:rounded-[20px] md:p-4">
                <dt className="text-[11px] text-ink-3 md:text-xs">{k}</dt>
                <dd className="mt-0.5 text-sm font-extrabold md:mt-1 md:text-lg">{v}{u && <span className="text-[11px] font-semibold text-ink-2 md:text-xs"> {u}</span>}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
        {DETAILS.map((d) => (
          <article key={d.title} className="flex flex-col overflow-hidden rounded-[18px] bg-surface-1 md:rounded-3xl">
            <Image src={d.img} alt={d.alt} width={274} height={160} className="aspect-[16/10] w-full object-cover md:aspect-video" />
            <div className="flex flex-col gap-1 px-3 pb-3 pt-2.5 md:gap-1.5 md:px-5 md:pb-5 md:pt-4">
              <h3 className="text-sm font-bold md:text-[17px]">{d.title}</h3>
              <p className="text-xs leading-normal text-ink-2 md:text-[15px] md:leading-relaxed">{d.body}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-[22px] bg-[#F1EDFB] p-4 text-[#2A2560] md:flex-row md:flex-wrap md:items-center md:gap-6 md:rounded-[28px] md:p-6">
        <Image src="/light/colors.jpg" alt="컬러 3종 — 라벤더 퍼플, 크림 아이보리, 딥 네이비" width={410} height={270} className="h-auto w-full rounded-xl md:w-[440px] md:flex-none md:rounded-2xl" />
        <div className="flex min-w-0 flex-1 flex-col gap-3 md:gap-3.5">
          <span className="hidden text-[13px] font-bold text-[#6864C7] md:block">Color</span>
          <h3 className="text-[17px] font-extrabold tracking-[-0.02em] md:text-[26px]">책상 위 분위기에 맞게, 3가지 컬러</h3>
          <ul className="flex flex-wrap gap-1.5 text-xs font-semibold md:gap-2 md:text-sm">
            {COLORS.map(([name, c]) => (
              <li key={name} className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 md:gap-2 md:px-3.5 md:py-2">
                <span aria-hidden className="size-3 rounded-full border border-black/10 md:size-3.5" style={{ background: c }} />
                {name}
              </li>
            ))}
          </ul>
          <Link href={`${ctaHref}${ctaHref.includes("?") ? "&" : "?"}want=notify`} className="hidden h-12 items-center self-start rounded-full bg-[#2A2560] px-5 text-[15px] font-bold text-white md:inline-flex">독서등 출시 소식도 함께 받기</Link>
        </div>
      </div>
      <p className="text-center text-[11px] leading-relaxed text-ink-3 md:text-xs">디자인 콘셉트 이미지예요. 사양과 색상은 개발 과정에서 달라질 수 있어요.<br className="md:hidden" /> 독서등 없이도 앱의 모든 기능을 쓸 수 있어요.</p>
    </section>
  );
}
