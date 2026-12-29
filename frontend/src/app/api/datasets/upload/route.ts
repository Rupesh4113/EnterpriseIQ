import { NextRequest, NextResponse } from "next/server";
import { DomainName, engine, extractAuthUser } from "@/lib/enterpriseEngine";

export async function POST(req: NextRequest) {
  try {
    const user = extractAuthUser(req.headers.get("authorization"));
    if (user && user.role === "viewer") {
      return NextResponse.json({ detail: "Viewer role cannot upload datasets" }, { status: 403 });
    }
    const formData = await req.formData();
    const domain = String(formData.get("domain") || "") as DomainName;
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ detail: "No file provided" }, { status: 400 });
    }
    if (!engine.datasets[domain]) {
      return NextResponse.json({ detail: `Unsupported domain '${domain}'` }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const report = engine.ingestFileBuffer(Buffer.from(arrayBuffer), file.name, domain);
    engine.logAudit(
      user?.sub || "demo-analyst@enterpriseiq.ai",
      user?.role || "analyst",
      "DATASET_UPLOAD",
      `datasets/${domain}`,
      { filename: report.filename, rows: report.cleaned_row_count }
    );
    return NextResponse.json({ status: "ingested_and_analyzed", quality_report: report });
  } catch (err: any) {
    return NextResponse.json({ detail: err.message || "Failed to process uploaded file" }, { status: 422 });
  }
}
