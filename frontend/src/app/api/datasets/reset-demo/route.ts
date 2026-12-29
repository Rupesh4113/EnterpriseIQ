import { NextRequest, NextResponse } from "next/server";
import { engine, extractAuthUser } from "@/lib/enterpriseEngine";

export async function POST(req: NextRequest) {
  const user = extractAuthUser(req.headers.get("authorization"));
  engine.resetDemoDatasets();
  engine.logAudit(user?.sub || "demo-analyst@enterpriseiq.ai", user?.role || "analyst", "RESET_DEMO_DATA", "datasets/all");
  return NextResponse.json({
    status: "demo_datasets_restored",
    datasets: Object.values(engine.metadata),
  });
}
