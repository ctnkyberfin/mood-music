export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { analyzeText } from "@/lib/analyzer";
import { AnalysisResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { text?: string };
    const text: string = body?.text || "";
    if (!text.trim()) {
      return NextResponse.json({ error: "text is required" }, { status: 400 });
    }
    const analysis: AnalysisResult = await analyzeText(text);
    return NextResponse.json({ analysis });
  } catch (err) {
    const message = err instanceof Error ? err.message : "analyze failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
