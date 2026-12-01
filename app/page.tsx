export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { hasSupabase, createClient } from "@/lib/supabase/server";
import { MARKET_TEST } from "@/lib/market";
import { Onboarding } from "@/components/Onboarding";
import { Landing } from "@/components/market/Landing";

export default async function Root({ searchParams }: { searchParams: Promise<{ utm_source?: string }> }) {
  const { utm_source } = await searchParams;
  let loggedIn = false;
  if (hasSupabase) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    loggedIn = Boolean(data.user);
  }

  if (MARKET_TEST) {
    const src = utm_source ? `?source=${encodeURIComponent(utm_source.slice(0, 60))}` : "";
    return <Landing loggedIn={loggedIn} ctaHref={loggedIn ? "/join/choose" : `/join${src}`} />;
  }
  if (loggedIn) redirect("/home");
  return <Onboarding />;
}
