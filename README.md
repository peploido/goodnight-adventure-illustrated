# Goodnight Adventure 🌙✨ (5-Step Illustrated Edition)

A gentle, kid-friendly interactive bedtime story web app built as a showcase project for an **AI Product Manager** portfolio.

## ✨ Key Features
- **Real AI Storytelling (`POST /api/story-step`):** Uses the **Gemini API** with **Structured JSON Output** (`storyText`, `title`, and exactly `3` emoji+label choices) while keeping `GEMINI_API_KEY` completely hidden on the server.
- **AI Bedtime Illustration (`POST /api/story-image`):** At the end of step 5, builds a storybook illustration prompt from the chosen hero, title, and journey choices and renders a unique bedtime illustration right above the completed story.
- **Zero-Config Fallback Engine:** If `GEMINI_API_KEY` is not set, the API automatically falls back to a soothing, built-in 5-step story generator (`src/data/mockStoryEngine.ts`).
- **Hero Picker:** Curated pool of 40 kid-friendly emoji characters (displays 20 at a time with *Shuffle Heroes*).
- **5-Step Interactive Loop:** Short & sweet bedtime pacing with a 5-star progress tracker, emoji breadcrumb trail, and 3 large clickable choices (emoji + short label) at steps 1–4.
- **Read Aloud (Web Speech API):** Built-in browser text-to-speech (`en-US`, calm `0.88` pace) with Start/Stop controls.
- **My Stories Library:** Save completed stories (including the illustration thumbnail) to `localStorage`, re-read them later, copy to clipboard, or print / save as PDF (`@media print`).

## 🚀 Deploy to Vercel
1. Push this repository to GitHub.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import your GitHub repository.
3. In **Environment Variables**, add:
   - `GEMINI_API_KEY` = your free key from [Google AI Studio](https://aistudio.google.com/)
4. Click **Deploy**!

## 💻 Local Development
```bash
npm install
cp .env.example .env.local
# (Optional) paste your GEMINI_API_KEY inside .env.local
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
