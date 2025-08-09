import { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET } from "@/lib/config";
import type { SpotifyFeatures, AnalysisResult } from "@/lib/types";

let cachedToken: { access_token: string; expires_at: number } | null = null;

interface SpotifyImage {
  url: string;
  height?: number;
  width?: number;
}
interface SpotifyArtist {
  id: string;
  name: string;
}
interface SpotifyAlbum {
  images?: SpotifyImage[];
}
interface SpotifyTrack {
  id: string;
  name: string;
  artists?: SpotifyArtist[];
  external_urls?: { spotify?: string };
  preview_url?: string | null;
  album?: SpotifyAlbum;
}

const ALLOWED_GENRE_SEEDS = new Set<string>([
  "turkish",
  "rock",
  "alt-rock",
  "pop",
  "dance",
  "chill",
  "ambient",
  "indie",
  "hip-hop",
  "rap",
]);

function sanitizeGenres(inputGenres: string[]): string[] {
  const mapped: string[] = [];
  for (const raw of inputGenres) {
    const g = (raw || "").toLowerCase().trim();
    if (!g) continue;
    const aliasMap: Record<string, string> = {
      lofi: "chill",
      "lo-fi": "chill",
      "turkish-pop": "turkish",
      "turkish-rap": "turkish",
      "turkish-90s": "turkish",
      "90s": "pop",
      "alt rock": "alt-rock",
      hiphop: "hip-hop",
    };
    const candidate = aliasMap[g] || g;
    if (ALLOWED_GENRE_SEEDS.has(candidate)) mapped.push(candidate);
  }
  if (mapped.length === 0) mapped.push("turkish", "pop", "rock");
  return Array.from(new Set(mapped)).slice(0, 5);
}

async function getAccessToken(): Promise<string> {
  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET) {
    throw new Error(
      "Spotify credentials missing. Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET."
    );
  }
  const now = Date.now();
  if (cachedToken && cachedToken.expires_at > now + 30_000)
    return cachedToken.access_token;

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization:
        "Basic " +
        Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString(
          "base64"
        ),
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `Spotify token error: ${res.status}${detail ? ` - ${detail}` : ""}`
    );
  }
  const data = (await res.json()) as {
    access_token: string;
    expires_in: number;
  };
  cachedToken = {
    access_token: data.access_token,
    expires_at: now + data.expires_in * 1000,
  };
  return cachedToken.access_token;
}

function pickBasicFeatures(features: SpotifyFeatures): SpotifyFeatures {
  const { target_energy, target_valence, target_tempo, target_danceability } =
    features;
  return { target_energy, target_valence, target_tempo, target_danceability };
}

async function searchFallback(
  token: string,
  analysis: Pick<AnalysisResult, "intention" | "genre_candidates">
) {
  const intent = (analysis.intention || "").toLowerCase();
  let q = "genre:pop";
  if (intent.includes("rahat")) q = "chill OR lofi OR ambient";
  else if (intent.includes("motive")) q = "rock OR dance OR pop";
  else if (analysis.genre_candidates.length > 0)
    q = analysis.genre_candidates.join(" OR ");

  const params = new URLSearchParams({ q, type: "track", limit: "12" });
  const url = `https://api.spotify.com/v1/search?${params.toString()}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `Spotify search error: ${res.status} url=${url}${
        detail ? ` body=${detail}` : ""
      }`
    );
  }
  const data = (await res.json()) as { tracks?: { items?: SpotifyTrack[] } };
  const items = data.tracks?.items || [];
  return items.map((t) => ({
    id: t.id,
    name: t.name,
    artists: t.artists?.map((a) => a.name) || [],
    url: t.external_urls?.spotify || "",
    preview_url: t.preview_url || null,
    images: t.album?.images?.map((i) => i.url) || [],
  }));
}

export async function getRecommendations(
  genres: string[],
  features: SpotifyFeatures,
  analysis?: AnalysisResult
) {
  const token = await getAccessToken();

  async function requestWithSeeds(
    seeds: string[],
    opts: { includeAllFeatures: boolean }
  ) {
    const params = new URLSearchParams({
      limit: "12",
      seed_genres: seeds.join(","),
    });
    const toUse = opts.includeAllFeatures
      ? features
      : pickBasicFeatures(features);
    for (const [k, v] of Object.entries(toUse))
      if (typeof v !== "undefined") params.set(k, String(v));
    const url = `https://api.spotify.com/v1/recommendations?${params.toString()}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(
        `Spotify recs error: ${res.status} url=${url}${
          detail ? ` body=${detail}` : ""
        }`
      );
    }
    const data = (await res.json()) as { tracks: SpotifyTrack[] };
    return (data.tracks || []).map((t) => ({
      id: t.id,
      name: t.name,
      artists: t.artists?.map((a) => a.name) || [],
      url: t.external_urls?.spotify || "",
      preview_url: t.preview_url || null,
      images: t.album?.images?.map((i) => i.url) || [],
    }));
  }

  const seedGenres = sanitizeGenres(genres);
  try {
    return await requestWithSeeds(seedGenres, { includeAllFeatures: true });
  } catch (_e1) {
    try {
      return await requestWithSeeds(seedGenres, { includeAllFeatures: false });
    } catch (_e2) {
      // Final fallback: search API
      return await searchFallback(token, {
        intention: analysis?.intention || "",
        genre_candidates: genres,
      });
    }
  }
}
