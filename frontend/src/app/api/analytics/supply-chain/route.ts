import { NextResponse } from "next/server";
import { engine } from "@/lib/enterpriseEngine";

export async function GET() {
  return NextResponse.json(engine.computeAllAnalytics().supply_chain);
}
