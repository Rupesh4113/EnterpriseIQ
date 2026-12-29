import { NextRequest, NextResponse } from "next/server";
import { DomainName, engine } from "@/lib/enterpriseEngine";

export async function GET(req: NextRequest, context: { params: Promise<{ domain: string }> }) {
  const { domain } = await context.params;
  const rows = engine.datasets[domain as DomainName];
  if (!rows) {
    return NextResponse.json({ detail: `Dataset '${domain}' not found` }, { status: 404 });
  }
  const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") || "25"), 100);
  return NextResponse.json({
    domain,
    metadata: engine.metadata[domain as DomainName],
    rows: rows.slice(0, limit),
  });
}
