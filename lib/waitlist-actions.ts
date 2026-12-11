"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { createClient, hasSupabase } from "@/lib/supabase/server";
import { notifyWaitlistSignup } from "@/lib/waitlist-notification";

/**
 * 마켓 테스트 사전 신청 — 계정 없이 이름 + 이메일만.
 * DB는 RPC(waitlist_*)로만 접근하고, 이어서 수정할 수 있는 편집 토큰은 httpOnly 쿠키에 둔다.
 */
const COOKIE = "horong_wl";
const COOKIE_OPTS = { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 24 * 180 };

async function readToken() {
  const v = (await cookies()).get(COOKIE)?.value;
  return v && /^[0-9a-f-]{36}$/i.test(v) ? v : null;
}

export type WaitlistEntry = {
  name: string; email: string; mode: string | null; read_style: string | null;
  use_intent: string | null; price_range: string | null; devices: string[];
};

export async function getWaitlistEntry(): Promise<WaitlistEntry | null> {
  const token = await readToken();
  if (!token) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("waitlist_get", { p_token: token });
  return ((data as WaitlistEntry[] | null) ?? [])[0] ?? null;
}

// ------------------------------------------------- 1단계: 이름 + 이메일
const StartSchema = z.object({
  name: z.string().trim().min(1).max(40),
  email: z.string().trim().email().max(254),
  consent: z.literal("on"),
  source: z.string().max(60).optional(),
  want: z.enum(["beta", "notify"]).optional().catch(undefined),
});

export async function startWaitlist(_prev: { error?: string } | undefined, formData: FormData): Promise<{ error?: string }> {
  const parsed = StartSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "이름과 이메일, 필수 동의를 확인해 주세요." };
  const { name, email, source, want } = parsed.data;
  const supabase = await createClient();
  if (!await registerWaitlist(supabase, name, email, source || null)) {
    return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  redirect(want ? `/join/choose?want=${want}` : "/join/choose");
}

async function registerWaitlist(supabase: Awaited<ReturnType<typeof createClient>>, name: string, email: string, source: string | null) {
  const { data, error } = await supabase.rpc("waitlist_start", { p_name: name, p_email: email, p_source: source });
  if (error || !data) return null;
  const token = String(data);
  (await cookies()).set(COOKIE, token, COOKIE_OPTS);
  after(() => notifyWaitlistSignup(name, email, token));
  return token;
}

const PreviewSchema = StartSchema.pick({ name: true, email: true, consent: true, source: true }).extend({
  interest: z.array(z.enum(["beta", "light"])).min(1).max(2),
});

export async function submitPreviewWaitlist(
  _prev: { error: string } | undefined,
  formData: FormData,
): Promise<{ error: string }> {
  const parsed = PreviewSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    consent: formData.get("consent"),
    source: formData.get("source") ?? undefined,
    interest: formData.getAll("interest"),
  });
  if (!parsed.success) return { error: "이름, 이메일, 관심 항목과 필수 동의를 확인해 주세요." };
  if (!hasSupabase) return { error: "로컬 Supabase 설정이 없어 아직 신청을 저장할 수 없어요." };

  const { name, email, interest, source } = parsed.data;
  const supabase = await createClient();
  const token = await registerWaitlist(supabase, name, email, source || "landing");
  if (!token) return { error: "이메일을 저장하지 못했어요. 잠시 후 다시 시도해 주세요." };

  const { data: entries, error: readError } = await supabase.rpc("waitlist_get", { p_token: token });
  const entry = (entries as WaitlistEntry[] | null)?.[0];
  const updateError = { error: "이메일은 저장했지만 관심 항목을 저장하지 못했어요. 다시 시도해 주세요." };
  if (readError || !entry) return updateError;

  const beta = interest.includes("beta");
  const { data, error } = await supabase.rpc("waitlist_update", {
    p_token: token,
    p_mode: beta ? "beta" : "notify",
    p_read: entry.read_style,
    p_use: interest.includes("light") ? "app_light" : "app_only",
    p_price: entry.price_range,
    p_devices: entry.devices,
  });
  if (error || !data) return updateError;
  redirect("/join/done");
}

// ------------------------------------------------- 2단계: 참여 방식 + 설문
const UpdateSchema = z.object({
  mode: z.enum(["beta", "notify"]),
  read_style: z.enum(["paper", "ebook", "both"]).nullable(),
  use_intent: z.enum(["app_only", "app_light", "undecided"]).nullable(),
  price_range: z.enum(["lt30k", "30_50k", "50_80k", "gte80k"]).nullable(),
  devices: z.array(z.enum(["ios", "android", "web"])).max(3),
});

export async function saveWaitlist(input: z.infer<typeof UpdateSchema>): Promise<{ error?: string }> {
  const parsed = UpdateSchema.safeParse(input);
  if (!parsed.success) return { error: "참여 방식을 골라 주세요." };
  const token = await readToken();
  if (!token) redirect("/join");
  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("waitlist_update", {
    p_token: token, p_mode: d.mode, p_read: d.read_style, p_use: d.use_intent, p_price: d.price_range, p_devices: d.devices,
  });
  if (error) return { error: "신청을 저장하지 못했어요. 다시 시도해 주세요." };
  if (!data) redirect("/join"); // 토큰 만료(같은 이메일로 다른 기기에서 다시 신청한 경우 등)
  redirect("/join/done");
}

// ------------------------------------------------- 완료: 신청 취소
export async function cancelWaitlist() {
  const token = await readToken();
  if (token) {
    const supabase = await createClient();
    await supabase.rpc("waitlist_cancel", { p_token: token });
  }
  (await cookies()).delete(COOKIE);
  redirect("/?canceled=1");
}
