import type { AnalysisResult, SpotifyFeatures } from "@/lib/types";

export function mapAnalysisToFeatures(
  analysis: AnalysisResult
): SpotifyFeatures {
  const features: SpotifyFeatures = {
    target_energy: clamp01(analysis.energy_target),
    target_valence: clamp01(analysis.valence_target),
  };
  if (typeof analysis.tempo_hint === "number") {
    features.target_tempo = Math.max(60, Math.min(160, analysis.tempo_hint));
  } else if (typeof analysis.tempo_hint === "string") {
    const v = parseInt(analysis.tempo_hint, 10);
    if (!Number.isNaN(v))
      features.target_tempo = Math.max(60, Math.min(160, v));
  }

  if (analysis.intention.includes("rahat")) {
    features.min_acousticness = 0.5;
    features.max_instrumentalness = 0.8;
    features.target_danceability = 0.4;
  } else if (analysis.intention.includes("motive")) {
    features.target_danceability = 0.6;
  }
  return features;
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}
