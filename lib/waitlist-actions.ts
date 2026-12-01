"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, requireUser } from "@/lib/supabase/server";

// ------------------------------------------------------------- 가입 (M02)
const JoinSchema = z.object({
  nickname: z.string().trim().min(1).max(24),
  email: z.string().trim().email(),
  password: z.string().min(6).max(72),
  age: z.literal("on"),
  privacy: z.literal("on"),
  marketing: z.literal("on").optional(),
  source: z.string().max(60).optional(),
  want: z.enum(["beta", "notify"]).optional().catch(undefined),
});

export async function joinSignUp(_prev: { error?: string } | undefined, formData: FormData): Promise<{ error?: string }> {
  const parsed = JoinSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "닉네임, 이메일, 6자 이상 비밀번호와 필수 동의를 확인해 주세요." };
  const { nickname, email, password, marketing, source, want } = parsed.data;
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "https://horong.vercel.app";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
      data: { nickname, marketing_opt_in: Boolean(marketing), terms_agreed_at: new Date().toISOString(), source: source || null },
    },
  });
  if (error) {
    if (/registered|exists/i.test(error.message)) return { error: "이미 가입한 이메일이에요. 로그인해 주세요." };
    return { error: "가입하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
  if (!data.session) redirect("/login?notice=" + encodeURIComponent("확인 메일을 보냈어요. 메일의 링크를 누른 뒤 로그인해 주세요"));
  redirect(want ? `/join/choose?want=${want}` : "/join/choose");
}

// ------------------------------------------------------- 참여 방식 (M03)
const WaitlistSchema = z.object({
  mode: z.enum(["beta", "notify"]),
  read_style: z.enum(["paper", "ebook", "both"]).nullable(),
  use_intent: z.enum(["app_only", "app_light", "undecided"]).nullable(),
  price_range: z.enum(["lt30k", "30_50k", "50_80k", "gte80k"]).nullable(),
  devices: z.array(z.enum(["ios", "android", "web"])).max(3),
});

export async function saveWaitlist(input: z.infer<typeof WaitlistSchema>): Promise<{ error?: string }> {
  const parsed = WaitlistSchema.safeParse(input);
  if (!parsed.success) return { error: "참여 방식을 골라 주세요." };
  const { supabase, user } = await requireUser();
  const meta = (user.user_metadata ?? {}) as { marketing_opt_in?: boolean; terms_agreed_at?: string; source?: string };
  const { data: existing } = await supabase.from("waitlist").select("marketing_opt_in, terms_agreed_at").eq("user_id", user.id).maybeSingle();
  const row = {
    user_id: user.id,
    ...parsed.data,
    devices: parsed.data.mode === "beta" ? parsed.data.devices : [],
    marketing_opt_in: existing?.marketing_opt_in ?? Boolean(meta.marketing_opt_in),
    terms_agreed_at: existing?.terms_agreed_at ?? meta.terms_agreed_at ?? new Date().toISOString(),
    source: meta.source ?? null,
  };
  const { error } = await supabase.from("waitlist").upsert(row, { onConflict: "user_id" });
  if (error) return { error: "신청을 저장하지 못했어요. 다시 시도해 주세요." };
  redirect("/join/done");
}

// --------------------------------------------------------- 완료 (M04)
export async function setMarketing(on: boolean) {
  const { supabase, user } = await requireUser();
  await supabase.from("waitlist").update({ marketing_opt_in: on }).eq("user_id", user.id);
  redirect("/join/done");
}

export async function cancelWaitlist() {
  const { supabase, user } = await requireUser();
  await supabase.from("waitlist").delete().eq("user_id", user.id);
  redirect("/join/choose?canceled=1");
}
