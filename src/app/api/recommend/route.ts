export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { mapAnalysisToFeatures } from "@/lib/mapping";
import { getRecommendations } from "@/lib/spotify";
import { AnalysisResult, AnalysisSchema } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { analysis?: unknown };
    const analysis: AnalysisResult = AnalysisSchema.parse(body?.analysis);
    const features = mapAnalysisToFeatures(analysis);
    const tracks = await getRecommendations(
      analysis.genre_candidates,
      features
    );
    return NextResponse.json({ tracks });
  } catch (err) {
    const message = err instanceof Error ? err.message : "recommend failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
