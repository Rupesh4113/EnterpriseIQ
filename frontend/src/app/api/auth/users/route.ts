import { NextRequest, NextResponse } from "next/server";
import { engine, extractAuthUser } from "@/lib/enterpriseEngine";

export async function GET(req: NextRequest) {
  const user = extractAuthUser(req.headers.get("authorization"));
  if (!user || !["admin", "executive"].includes(user.role)) {
    return NextResponse.json({ detail: "Admin or Executive authentication required" }, { status: 403 });
  }
  return NextResponse.json(
    engine.users.map(({ password: _pw, ...rest }) => rest)
  );
}
