import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    service: "EnterpriseIQ – Autonomous Business Intelligence Agent",
    version: "1.0.0",
    demo_mode: true,
    runtime: "Next.js Open-Source Serverless Engine",
  });
}
