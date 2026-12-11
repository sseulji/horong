"use client";

import { useActionState } from "react";
import { submitPreviewWaitlist } from "@/lib/waitlist-actions";
import styles from "./preview.module.css";

export function PreviewForm({ source }: { source: string }) {
  const [state, action, pending] = useActionState(submitPreviewWaitlist, undefined);

  return (
    <form className={styles.form} action={action}>
      <input name="source" type="hidden" value={source} />
      <label className={styles.emailLabel}>이름
        <input name="name" required autoComplete="name" placeholder="홍길동" maxLength={40} />
      </label>
      <label className={styles.emailLabel}>이메일
        <input name="email" type="email" required autoComplete="email" placeholder="example@email.com" maxLength={254} />
      </label>
      <fieldset>
        <legend>관심 항목</legend>
        <label><input type="checkbox" name="interest" value="beta" defaultChecked /> 앱 베타 테스트</label>
        <label><input type="checkbox" name="interest" value="light" /> 독서등 얼리버드</label>
      </fieldset>
      <label><input type="checkbox" name="consent" required /> 만 14세 이상이며, 출시·베타 안내를 위한 이름과 이메일 수집·이용에 동의해요. (필수)</label>
      <button className={styles.cta} type="submit" disabled={pending}>
        {pending ? "저장하는 중…" : "사전신청 완료하기"}
      </button>
      <small>결제 없음 · 언제든 취소 · 출시 알림 우선</small>
      {state?.error && <p className={styles.status} role="alert">{state.error}</p>}
    </form>
  );
}
