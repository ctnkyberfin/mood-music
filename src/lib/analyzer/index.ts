import { PROVIDER } from "@/lib/config";
import { analyzeWithGroq } from "@/lib/analyzer/groqProvider";
import { analyzeWithRules } from "@/lib/analyzer/ruleProvider";
import { AnalysisResult } from "@/lib/types";

export async function analyzeText(input: string): Promise<AnalysisResult> {
  try {
    if (PROVIDER === "groq") {
      const result = await analyzeWithGroq(input);
      return result;
    }
  } catch (_err: unknown) {
    // fall through to rules
  }
  return analyzeWithRules(input);
}
