import Groq from "groq-sdk";
import { AnalysisSchema, AnalysisResult } from "@/lib/types";
import { GROQ_API_KEY } from "@/lib/config";

const SYSTEM_PROMPT = `Sen Türkçe konuşan bir yardımcı modelsin. Kullanıcının kısa serbest metin ruh hali açıklamasını oku ve aşağıdaki JSON şemasına uygun, kısa ve kararlı bir çıktı üret.
Sadece JSON döndür.
Alanlar: mood_primary, mood_secondary, intention, intensity (0-1), energy_target (0-1), valence_target (0-1), tempo_hint, genre_candidates (en fazla 3), rationale (kısa).`;

export async function analyzeWithGroq(input: string): Promise<AnalysisResult> {
  if (!GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY");
  }
  const client = new Groq({ apiKey: GROQ_API_KEY });
  const prompt = `Kullanıcı: ${input}\n\nCevabı sadece JSON olarak üret.`;
  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    temperature: 0.2,
    max_tokens: 300,
  });

  const content = completion.choices?.[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content);
  const validated = AnalysisSchema.parse(parsed);
  return validated;
}
