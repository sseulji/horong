export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { hasSupabase, createClient } from "@/lib/supabase/server";
import { MARKET_TEST } from "@/lib/market";
import { Onboarding } from "@/components/Onboarding";
import { Landing } from "@/components/market/Landing";
import { getWaitlistEntry } from "@/lib/waitlist-actions";

export default async function Root({ searchParams }: { searchParams: Promise<{ utm_source?: string; canceled?: string }> }) {
  const { utm_source, canceled } = await searchParams;
  let loggedIn = false;
  if (hasSupabase) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    loggedIn = Boolean(data.user);
  }

  if (MARKET_TEST) {
    const entry = await getWaitlistEntry();
    const src = utm_source ? `?source=${encodeURIComponent(utm_source.slice(0, 60))}` : "";
    return <Landing hasEntry={Boolean(entry?.mode)} canceled={canceled === "1"} ctaHref={entry ? "/join/choose" : `/join${src}`} />;
  }
  if (loggedIn) redirect("/home");
  return <Onboarding />;
}
