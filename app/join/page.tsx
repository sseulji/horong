export const dynamic = "force-dynamic";

import { JoinForm } from "@/components/market/JoinForm";
import { getWaitlistEntry } from "@/lib/waitlist-actions";

export const metadata = { title: "출시 소식 받기" };

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ want?: string; source?: string }> }) {
  const { want, source } = await searchParams;
  const entry = await getWaitlistEntry();
  const w = want === "beta" || want === "notify" ? want : undefined;
  return <JoinForm want={w} source={source?.slice(0, 60)} initialName={entry?.name} initialEmail={entry?.email} />;
}
