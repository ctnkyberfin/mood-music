"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/lib/types";

interface UiTrack {
  id: string;
  name: string;
  artists: string[];
  url: string;
  preview_url: string | null;
  images: string[];
}

export default function Home() {
  const [text, setText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [tracks, setTracks] = useState<UiTrack[]>([]);

  async function submit() {
    setLoading(true);
    setError(null);
    setTracks([]);
    setAnalysis(null);
    try {
      const aRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const aJson = (await aRes.json()) as {
        analysis?: AnalysisResult;
        error?: string;
      };
      if (!aRes.ok || !aJson.analysis)
        throw new Error(aJson.error || "analyze failed");
      setAnalysis(aJson.analysis);

      const rRes = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis: aJson.analysis }),
      });
      const rJson = (await rRes.json()) as {
        tracks?: UiTrack[];
        error?: string;
      };
      if (!rRes.ok || !rJson.tracks)
        throw new Error(rJson.error || "recommend failed");
      setTracks(rJson.tracks || []);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Hata";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6" suppressHydrationWarning>
      <h1 className="text-2xl font-semibold">Ruh Hali → Müzik Öneri</h1>
      <div className="space-y-2">
        <label className="block text-sm">Bugün nasıl hissediyorsun?</label>
        <textarea
          className="w-full border rounded p-3 text-sm bg-transparent"
          rows={3}
          placeholder="ör. bugün çok stresli geçti ama rahatlamak istiyorum"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          onClick={submit}
          disabled={loading || !text.trim()}
          className="px-4 py-2 rounded bg-foreground text-background disabled:opacity-50"
        >
          {loading ? "Analiz ediliyor..." : "Öneri Al"}
        </button>
      </div>

      {error && <div className="text-red-500 text-sm">{error}</div>}

      {analysis && (
        <div className="border rounded p-3 text-sm">
          <div className="font-medium mb-2">Analiz</div>
          <pre className="text-xs whitespace-pre-wrap">
            {JSON.stringify(analysis, null, 2)}
          </pre>
        </div>
      )}

      {tracks.length > 0 && (
        <div className="space-y-3">
          <div className="font-medium">Önerilen Şarkılar</div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {tracks.map((t) => (
              <li key={t.id} className="border rounded p-3">
                <div className="font-medium">{t.name}</div>
                <div className="text-xs opacity-80">{t.artists.join(", ")}</div>
                <div className="mt-2 flex gap-2">
                  <a
                    className="text-blue-600 underline text-sm"
                    href={t.url}
                    target="_blank"
                  >
                    Spotify
                  </a>
                  {t.preview_url && (
                    <audio controls src={t.preview_url} className="w-full" />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
