import { NextRequest, NextResponse } from "next/server";
import { StoryChoice } from "@/data/characters";

interface ImageRequestBody {
  heroName: string;
  title: string;
  trail: StoryChoice[];
  paragraphs?: string[];
}

export async function POST(req: NextRequest) {
  let body: ImageRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { heroName, title, trail = [], paragraphs = [] } = body;
  const fullStory = paragraphs.join(" ").trim();
  const apiKey = process.env.GEMINI_API_KEY;

  // 1. Zbierz prosty opis głównej sceny na podstawie CAŁEJ bajki
  let sceneDescription = `a happy cute little ${heroName} with ${trail
    .slice(1)
    .map((item) => item.label)
    .filter(Boolean)
    .join(", ")}`;

  if (apiKey && apiKey !== "your_gemini_api_key_here" && fullStory) {
    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: "You are an art director for a toddler picture book. Summarize the single cutest, most iconic visual scene from the provided story in ONE simple English sentence (max 25 words). Focus ONLY on simple, concrete shapes, objects, and characters actually mentioned in the story. Keep it cheerful and gentle. No abstract words.",
                },
              ],
            },
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `Hero: ${heroName}\nStory title: ${title}\nFull story: ${fullStory}`,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.4,
            },
          }),
        }
      );

      if (geminiRes.ok) {
        const geminiData = await geminiRes.json();
        const extracted = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (extracted) {
          sceneDescription = extracted.replace(/^["']|["']$/g, "");
        }
      }
    } catch (err) {
      console.error("Scene extraction failed, using trail fallback:", err);
    }
  }

  // 2. Wymuś maksymalnie prosty, płaski styl bajkowy (zero creepy efektów)
  const prompt = [
    `Simple flat 2D children's board book vector illustration depicting: ${sceneDescription}.`,
    `Style: minimal geometric cartoon, rounded friendly shapes, soft pastel colors, simple clean outlines, flat shading like a cute sticker or toddler book.`,
    `No realism, no 3D render, no complex textures, no dramatic shadows, no creepy details, no text, no words.`,
  ].join(" ");

  const encodedPrompt = encodeURIComponent(prompt);
  const seed = Math.floor(Math.random() * 100000);
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=576&seed=${seed}&model=flux&nologo=true&safe=true`;

  return NextResponse.json({
    imageUrl,
    prompt,
    sceneDescription,
    title,
  });
}
