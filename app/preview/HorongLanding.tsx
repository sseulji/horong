import Link from "next/link";
import { LAUNCH_LABEL } from "@/lib/market";
import { PreviewForm } from "./PreviewForm";
import { AppGallery } from "./AppGallery";
import styles from "./preview.module.css";

const reasons = [
  ["마음에 남는 문장을 만났을 때", "밑줄 긋고 싶은 장면이 생겨도, 기록은 메모장 어딘가에 흩어진다."],
  ["이야기 나눌 사람이 없을 때", "같은 책을 읽는 사람을 찾기 어렵고, 감상은 혼자 품은 채 끝난다."],
  ["다시 책을 펼칠 이유가 필요할 때", "호롱은 같은 장면에 멈춘 사람을 이어 준다."],
];

const steps = [
  "읽다 멈춘 문장에서 손가락으로 쓰윽-",
  "그 페이지가 앱에 저장돼요",
  "같은 문장에 멈춘 사람의 감상이 열려요",
];

const details = [
  ["imgRectangle2.png", "클립 그립", "두께 상관없이 표지에 고정"],
  ["imgRectangle3.png", "눈이 편한 빛", "플리커 없는 따뜻한 색온도"],
  ["imgRectangle4.png", "자유로운 각도", "플렉시블 넥으로 빛 방향 조절"],
  ["imgImage5623.png", "앱으로 밝기 조절", "휴대폰에서 독서등 밝기 조절"],
];

const features = [
  ["탭 저장", "읽다 멈춘 문장에서 독서등을 톡 하면 그 페이지가 앱에 저장돼요."],
  ["독서 시간 자동 기록", "불을 켠 시간이 그대로 독서 시간으로 쌓여요."],
  ["빛 알림", "내 장면에 감상이 달리면 독서등이 은은하게 알려줘요."],
];

const faq = [
  ["사전신청 시 결제가 진행되나요?", "아니요. 이메일만 받고, 결제는 진행되지 않아요."],
  ["출시 일정은 언제인가요?", `호롱은 ${LAUNCH_LABEL} 출시 예정이에요.`],
  ["앱만 따로 사용할 수 있나요?", "네. 독서등 없이도 앱으로 기록하고 감상을 나눌 수 있어요."],
  ["사전신청 혜택은 무엇인가요?", "출시 알림과 얼리버드 혜택을 가장 먼저 받아요."],
];

export function HorongLanding({ applicationHref, canceled, source = "preview" }: {
  applicationHref?: string;
  canceled?: boolean;
  source?: string;
}) {
  return (
    <div className={styles.page} id="top">
      <header className={styles.header}>
        <a href="#top" aria-label="호롱 처음으로"><img src="/figma/imgFrame.svg" width="109" height="26" alt="호롱 HORONG" /></a>
        {applicationHref
          ? <Link href={applicationHref} className={styles.cta}>내 신청</Link>
          : <a href="#pre-order" className={styles.cta}>사전신청</a>}
      </header>

      {canceled && <p className={styles.notice} role="status">신청을 취소하고 남긴 정보를 삭제했어요.</p>}

      <main>
        <section className={styles.hero}>
          <img className={styles.heroImage} src="/figma/hero.png" alt="" fetchPriority="high" />
          <video className={styles.heroVideo} autoPlay muted loop playsInline poster="/figma/hero.png" aria-hidden="true">
            <source src="/figma/hero.mp4" type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
          </video>
          <div className={styles.heroCopy}>
            <span className={styles.badge}>독서 기록 앱 + 스마트 독서등</span>
            <h1>호롱</h1>
            <p className={styles.heroTitle}>책 위의 작은 독서등과<br />소셜 리딩 앱.</p>
            <p className={styles.heroBody}>독서등을 켜는 순간<br />다른 독자와 연결돼요.</p>
            <a className={styles.cta} href="#pre-order">사전신청하기</a>
            <small>결제 없이 이메일만 받아요</small>
          </div>
        </section>

        <section className={styles.section}>
          <p className={styles.kicker}>WHY HORONG</p>
          <h2>혼자 읽어도,<br />혼자가 아니다</h2>
          <ol className={styles.reasons}>
            {reasons.map(([title, description], index) => (
              <li key={title} className={styles.reason}>
                <span className={styles.number}>0{index + 1}</span>
                <h3>{title}</h3><p>{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${styles.section} ${styles.how}`}>
          <p className={styles.kicker}>HOW IT WORKS</p>
          <h2>독서등을 톡,<br />같은 문장의 감상이 보여요</h2>
          <div className={styles.demo}>
            <img src="/figma/how-it-works.jpg" width="342" height="428" alt="호롱으로 독서 기록을 남기는 모습" loading="lazy" />
            <video autoPlay muted loop playsInline poster="/figma/how-it-works.jpg" aria-hidden="true">
              <source src="/figma/how-it-works.mp4" type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
            </video>
          </div>
          <ol className={styles.steps}>{steps.map((step, index) => (
            <li key={step}><span className={styles.stepNumber}>{index + 1}</span>{step}</li>
          ))}</ol>
        </section>

        <section className={styles.section}>
          <p className={styles.kicker}>THE LIGHT</p>
          <h2>작지만,<br />오래 머무는 빛</h2>
          <p className={styles.description}>어떤 책에도 끼워지는 클립형 스마트 독서등. 옆 사람의 잠을 깨우지 않는 밝기로 한 페이지만 비춘다.</p>
          <img className={styles.product} src="/figma/imgRectangle1.png" width="342" height="527" alt="라벤더 퍼플 호롱 독서등" loading="lazy" />
          <dl className={styles.specs}>
            <div><dt>헤드</dt><dd>Ø60×68 <small>mm</small></dd></div>
            <div><dt>전체 높이</dt><dd>240 <small>mm</small></dd></div>
            <div><dt>충전</dt><dd>USB-C</dd></div>
          </dl>
          <div className={styles.details}>
            {details.map(([src, title, description]) => (
              <article key={title}>
                <img src={`/figma/${src}`} alt="" loading="lazy" />
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
          <div className={styles.colors}>
            <p className={styles.kicker}>COLOR</p>
            <h3>책상 위 분위기에 맞게, 3가지 컬러</h3>
            <img className={styles.colorPhoto} src="/figma/imgRectangle6.png" width="306" height="187" alt="라벤더 퍼플, 크림 아이보리, 딥 네이비 독서등" loading="lazy" />
            <ul className={styles.swatches}>
              {[["라벤더 퍼플", "17"], ["크림 아이보리", "19"], ["딥 네이비", "21"]].map(([label, icon]) => (
                <li key={label}><img src={`/figma/imgVector${icon}.svg`} width="10" height="10" alt="" />{label}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${styles.section} ${styles.feature}`}>
          <p className={styles.kicker}>FEATURE</p>
          <h2>독서등을 톡,<br />그 문장이 앱에 남아요</h2>
          <div className={styles.featureMedia}>
            <img src="/figma/feature.png" width="342" height="607" alt="밤에 호롱 독서등을 켜고 책을 읽는 모습" loading="lazy" />
            <video className={styles.featureVideo} autoPlay muted loop playsInline poster="/figma/feature.png" aria-hidden="true">
              <source src="/figma/feature.mp4" type="video/mp4" media="(prefers-reduced-motion: no-preference)" />
            </video>
          </div>
          <ul className={styles.features}>
            {features.map(([title, description]) => (
              <li key={title}><h3>{title}</h3><p>{description}</p></li>
            ))}
          </ul>
        </section>

        <section className={`${styles.section} ${styles.appSection}`}>
          <p className={styles.kicker}>THE APP</p>
          <h2>같은 장면에서<br />감상이 이어진다</h2>
          <AppGallery />
        </section>

        <section className={styles.orderSection} id="pre-order">
          <div className={styles.order}>
            <p className={styles.kicker}>PRE-ORDER</p>
            <h2>가장 먼저,<br />호롱의 빛을 만난다</h2>
            <p className={styles.description}>출시 알림과 얼리버드 혜택을 가장 먼저 보낸다.</p>
            <PreviewForm source={source} />
          </div>
        </section>

        <section className={`${styles.section} ${styles.faq}`}>
          <p className={styles.kicker}>FAQ</p>
          <h2>자주 묻는 질문</h2>
          {faq.map(([question, answer], index) => (
            <details key={question} name="horong-faq" open={index === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
      </main>

      <footer className={styles.footer}>
        <strong><img src="/figma/imgVector33.svg" width="10" height="10" alt="" /> HORONG 호롱</strong>
        <p>같은 문장에 멈춘 사람을 비추는 불</p>
        <p><a href="https://www.instagram.com/horong_light/">Instagram @horong_light</a> · 개인정보처리방침 · 이용약관</p>
        <span aria-hidden="true" className={styles.wordmark}>HORONG</span>
      </footer>
    </div>
  );
}
