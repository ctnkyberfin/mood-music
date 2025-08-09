import { z } from "zod";

export const AnalysisSchema = z.object({
  mood_primary: z.string().min(1),
  mood_secondary: z.string().optional().default(""),
  intention: z.string().min(1),
  intensity: z.number().min(0).max(1),
  energy_target: z.number().min(0).max(1),
  valence_target: z.number().min(0).max(1),
  tempo_hint: z.union([z.string(), z.number()]).optional(),
  genre_candidates: z.array(z.string()).min(1).max(3),
  rationale: z.string().optional().default(""),
});

export type AnalysisResult = z.infer<typeof AnalysisSchema>;

export type ProviderName = "groq" | "rule";

export interface SpotifyFeatures {
  target_energy?: number;
  target_valence?: number;
  target_danceability?: number;
  target_tempo?: number;
  min_acousticness?: number;
  max_instrumentalness?: number;
}

export interface RecommendationRequest {
  text: string;
}

export interface RecommendationResponse {
  analysis: AnalysisResult;
  tracks: Array<{
    id: string;
    name: string;
    artists: string[];
    url: string;
    preview_url: string | null;
    images: string[];
  }>;
}
