# Mood Music (Free MVP)

Turkce dogal dil ruh hali metninden muzik onerileri ureten Next.js uygulamasi.

## Kurulum

1. Bagimliliklar:
   ```bash
   npm i
   ```
2. Ortam degiskenleri: `.env.local` olusturun
   ```env
   GROQ_API_KEY=YOUR_GROQ_KEY
   PROVIDER=groq
   SPOTIFY_CLIENT_ID=YOUR_SPOTIFY_CLIENT_ID
   SPOTIFY_CLIENT_SECRET=YOUR_SPOTIFY_CLIENT_SECRET
   NEXT_PUBLIC_APP_NAME=Mood Music
   ```
   - Ucretsiz LLM: groq.com'dan API key alin.
   - Spotify: Developer Dashboard'da bir uygulama acin ve client id/secret alin.

## Calistirma

```bash
npm run dev
```

- UI: http://localhost:3000
- API: `POST /api/analyze`, `POST /api/recommend`

## Test

```bash
npm run test
```

## Notlar

- LLM kapaliysa `PROVIDER=rule` ile kural tabanli analiz calisir.
- Kullanici verisi server-sideta islenir; anahtarlar client'a gonderilmez.
