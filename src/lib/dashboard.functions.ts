import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type DashboardKpis = {
  totalCustomers: number;
  pointsDistributed: number;
  pointsRedeemed: number;
  vouchersIssued: number;
  vouchersUsed: number;
  vouchersExpired: number;
  utilizationRate: number; // 0..1
  topRewards: { name: string; count: number }[];
};

export const getDashboardKpis = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<DashboardKpis> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: est } = await supabaseAdmin.from("establishments").select("id").eq("owner_id", context.userId).maybeSingle();
    if (!est) {
      return { totalCustomers: 0, pointsDistributed: 0, pointsRedeemed: 0, vouchersIssued: 0, vouchersUsed: 0, vouchersExpired: 0, utilizationRate: 0, topRewards: [] };
    }

    const [cards, txs, vouchers] = await Promise.all([
      supabaseAdmin.from("wallet_cards").select("id", { count: "exact", head: true }).eq("establishment_id", est.id),
      supabaseAdmin.from("point_transactions").select("type, amount").eq("establishment_id", est.id),
      supabaseAdmin.from("vouchers").select("status, reward_name_snapshot").eq("establishment_id", est.id),
    ]);

    const pointsDistributed = (txs.data ?? []).filter((t) => t.type === "EARN").reduce((s, t) => s + (t.amount ?? 0), 0);
    const pointsRedeemed = (txs.data ?? []).filter((t) => t.type === "REDEEM").reduce((s, t) => s + (t.amount ?? 0), 0);

    const issued = vouchers.data?.length ?? 0;
    const used = (vouchers.data ?? []).filter((v) => v.status === "USED").length;
    const expired = (vouchers.data ?? []).filter((v) => v.status === "EXPIRED").length;
    const counts = new Map<string, number>();
    for (const v of vouchers.data ?? []) counts.set(v.reward_name_snapshot, (counts.get(v.reward_name_snapshot) ?? 0) + 1);
    const topRewards = [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5);

    return {
      totalCustomers: cards.count ?? 0,
      pointsDistributed, pointsRedeemed,
      vouchersIssued: issued, vouchersUsed: used, vouchersExpired: expired,
      utilizationRate: issued ? used / issued : 0,
      topRewards,
    };
  });