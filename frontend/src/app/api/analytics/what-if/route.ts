import { NextRequest, NextResponse } from "next/server";
import { engine } from "@/lib/enterpriseEngine";

export async function GET(req: NextRequest) {
  const pct = Number(req.nextUrl.searchParams.get("demand_increase_pct") || "10");
  const a = engine.computeAllAnalytics();
  const sc = a.supply_chain.kpis;
  const hr = a.hr.kpis;
  const factor = 1 + pct / 100;
  return NextResponse.json({
    demand_increase_pct: pct,
    baseline: {
      inventory_shortages: sc.inventory_shortage_alerts,
      delay_rate_pct: Number((100 - sc.on_time_delivery_pct).toFixed(1)),
      financial_exposure_usd: sc.estimated_financial_exposure_usd,
      recommended_surge_ftes: hr.recommended_staffing_additions,
    },
    projected: {
      inventory_shortages: Math.round(sc.inventory_shortage_alerts * (1 + (pct / 100) * 2.6)),
      delay_rate_pct: Number(((100 - sc.on_time_delivery_pct) * (1 + (pct / 100) * 1.4)).toFixed(1)),
      financial_exposure_usd: Number((sc.estimated_financial_exposure_usd * (1 + (pct / 100) * 1.7)).toFixed(2)),
      recommended_surge_ftes: Math.round(hr.recommended_staffing_additions * factor + Math.max(0, pct * 0.4)),
    },
  });
}
