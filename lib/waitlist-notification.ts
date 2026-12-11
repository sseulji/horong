import "server-only";

import { createHash } from "node:crypto";

export async function notifyWaitlistSignup(name: string, email: string, token: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.WAITLIST_NOTIFICATION_FROM;
  const to = process.env.WAITLIST_NOTIFICATION_TO;
  if (!apiKey || !from || !to) return;

  const eventId = createHash("sha256").update(token).digest("hex");
  const applicantName = name.replace(/[\p{Cc}\u2028\u2029]+/gu, " ").trim();
  const subject = applicantName
    ? `[호롱] ${applicantName}님이 사전신청했어요`
    : "[호롱] 새 사전신청이 들어왔어요";
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `horong-waitlist/${eventId}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text: `호롱 사전신청 이메일이 저장됐어요.\n\n신청 이메일: ${email.toLowerCase()}\n\n전체 신청 내역은 Supabase의 waitlist 테이블에서 확인할 수 있어요.`,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!result.ok) console.error("Waitlist notification rejected by Resend", result.status);
  } catch {
    console.error("Waitlist notification delivery request failed");
  }
}
