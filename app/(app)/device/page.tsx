import { requireUser } from "@/lib/supabase/server";
import { DeviceSimulator } from "@/components/DeviceSimulator";

export const metadata = { title: "내 호롱 독서등" };

export default async function DevicePage() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("devices").select("color_temp, preset").eq("user_id", user.id).eq("kind", "virtual").maybeSingle();
  return <DeviceSimulator initialTemp={data?.color_temp ?? 3200} initialPreset={(data?.preset as "night" | "day" | "sleep" | "custom") ?? "night"} />;
}
