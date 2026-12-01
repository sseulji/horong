export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { JoinForm } from "@/components/market/JoinForm";

export const metadata = { title: "간편 가입" };

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ want?: string; source?: string }> }) {
  const { want, source } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const w = want === "beta" || want === "notify" ? want : undefined;
  if (data.user) redirect(w ? `/join/choose?want=${w}` : "/join/choose");
  return <JoinForm want={w} source={source?.slice(0, 60)} />;
}
