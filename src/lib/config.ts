export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Mood Music";
export const PROVIDER = (process.env.PROVIDER || "groq") as "groq" | "rule";
export const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
export const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || "";
export const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || "";
