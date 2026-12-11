export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { hasSupabase, createClient } from "@/lib/supabase/server";
import { MARKET_TEST } from "@/lib/market";
import { Onboarding } from "@/components/Onboarding";
import { HorongLanding } from "./preview/HorongLanding";
import { getWaitlistEntry } from "@/lib/waitlist-actions";

export default async function Root({ searchParams }: { searchParams: Promise<{ utm_source?: string; canceled?: string }> }) {
  const { utm_source, canceled } = await searchParams;
  if (MARKET_TEST) {
    const entry = await getWaitlistEntry();
    const applicationHref = entry ? (entry.mode ? "/join/done" : "/join/choose") : undefined;
    const source = typeof utm_source === "string" ? utm_source.slice(0, 60) : "";
    return <HorongLanding applicationHref={applicationHref} canceled={canceled === "1"} source={source || "landing"} />;
  }

  if (hasSupabase) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (data.user) redirect("/home");
  }

  return <Onboarding />;
}
