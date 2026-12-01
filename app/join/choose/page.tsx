export const dynamic = "force-dynamic";

import { requireUser } from "@/lib/supabase/server";
import { ChooseForm } from "@/components/market/ChooseForm";

export const metadata = { title: "참여 방식 선택" };

export default async function ChoosePage({ searchParams }: { searchParams: Promise<{ want?: string; canceled?: string }> }) {
  const { want, canceled } = await searchParams;
  const { supabase, user } = await requireUser();
  const { data: row } = await supabase.from("waitlist").select("mode, read_style, use_intent, price_range, devices").eq("user_id", user.id).maybeSingle();
  const initialMode = (row?.mode ?? (want === "beta" || want === "notify" ? want : null)) as "beta" | "notify" | null;
  return (
    <ChooseForm
      canceled={canceled === "1"}
      initial={{
        mode: initialMode,
        read_style: row?.read_style ?? null,
        use_intent: row?.use_intent ?? null,
        price_range: row?.price_range ?? null,
        devices: row?.devices ?? [],
      }}
      editing={Boolean(row)}
    />
  );
}
