import { NextResponse } from "next/server";
import { engine } from "@/lib/enterpriseEngine";

export async function GET() {
  return NextResponse.json({
    demo_mode: true,
    datasets: Object.values(engine.metadata),
  });
}
