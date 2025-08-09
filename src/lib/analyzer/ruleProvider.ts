import { AnalysisResult } from "@/lib/types";

const KEYWORDS = {
  sad: ["üzgün", "mutsuz", "canım sıkkın", "moralim bozuk", "hüzün"],
  stressed: ["stresli", "gergin", "yoğun", "bunaldım", "bunalım"],
  happy: ["mutlu", "keyfim yerinde", "neşeli", "iyi hissediyorum"],
  energetic: ["enerjik", "coşkulu"],
  relax: ["rahatlamak", "dinlenmek", "sakinleşmek", "chill"],
  motivate: ["motive", "motivasyon", "gaza gelmek", "enerjim yerine gelsin"],
  nostalgia: ["nostalji", "90lar", "eski günler", "retro"],
};

export function analyzeWithRules(input: string): AnalysisResult {
  const text = input.toLowerCase();
  const has = (arr: string[]) => arr.some((k) => text.includes(k));

  let mood_primary = "nötr";
  const mood_secondary = "";
  let intention = "keşfet";
  let energy_target = 0.5;
  let valence_target = 0.5;
  let tempo_hint: number | string | undefined = undefined;
  const genre_candidates: string[] = [];

  if (has(KEYWORDS.sad)) {
    mood_primary = "üzgün";
    valence_target = 0.45;
  }
  if (has(KEYWORDS.stressed)) {
    mood_primary = mood_primary === "nötr" ? "stresli" : mood_primary;
    energy_target = 0.35;
  }
  if (has(KEYWORDS.happy)) {
    mood_primary = "mutlu";
    valence_target = 0.75;
  }

  if (has(KEYWORDS.relax)) {
    intention = "rahatlamak";
    energy_target = Math.min(energy_target, 0.4);
    valence_target = Math.max(valence_target, 0.55);
    genre_candidates.push("lofi", "chill", "ambient");
    tempo_hint = 70;
  } else if (has(KEYWORDS.motivate) || has(KEYWORDS.energetic)) {
    intention = "motive olmak";
    energy_target = Math.max(energy_target, 0.75);
    valence_target = Math.max(valence_target, 0.55);
    genre_candidates.push("rock", "alt-rock", "turkish-rock");
    tempo_hint = 120;
  } else if (has(KEYWORDS.nostalgia)) {
    intention = "nostalji";
    valence_target = 0.6;
    energy_target = 0.55;
    genre_candidates.push("turkish-90s", "turkish-pop");
    tempo_hint = 100;
  } else {
    genre_candidates.push("turkish-pop", "turkish-rap");
  }

  const result: AnalysisResult = {
    mood_primary,
    mood_secondary,
    intention,
    intensity: 0.6,
    energy_target,
    valence_target,
    tempo_hint,
    genre_candidates: genre_candidates.slice(0, 3),
    rationale: "Basit anahtar kelime çıkarsaması ile oluşturuldu",
  };
  return result;
}
