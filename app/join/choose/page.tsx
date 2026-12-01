export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { ChooseForm } from "@/components/market/ChooseForm";
import { getWaitlistEntry } from "@/lib/waitlist-actions";

export const metadata = { title: "참여 방식 선택" };

export default async function ChoosePage({ searchParams }: { searchParams: Promise<{ want?: string }> }) {
  const { want } = await searchParams;
  const entry = await getWaitlistEntry();
  if (!entry) redirect(want ? `/join?want=${want}` : "/join");
  const initialMode = (entry.mode ?? (want === "beta" || want === "notify" ? want : null)) as "beta" | "notify" | null;
  return (
    <ChooseForm
      name={entry.name}
      editing={Boolean(entry.mode)}
      initial={{ mode: initialMode, read_style: entry.read_style, use_intent: entry.use_intent, price_range: entry.price_range, devices: entry.devices ?? [] }}
    />
  );
}
