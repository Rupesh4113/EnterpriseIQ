import { NextRequest, NextResponse } from "next/server";
import { engine } from "@/lib/enterpriseEngine";

export async function POST(req: NextRequest) {
  const { question } = await req.json();
  if (!question || String(question).trim().length < 2) {
    return NextResponse.json({ detail: "Question must be at least 2 characters" }, { status: 400 });
  }
  return NextResponse.json(engine.answerQuestion(String(question)));
}
