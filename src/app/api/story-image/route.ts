import { NextRequest, NextResponse } from "next/server";
import { StoryChoice } from "@/data/characters";

interface ImageRequestBody {
  heroName: string;
  title: string;
  trail: StoryChoice[];
}

export async function POST(req: NextRequest) {
  let body: ImageRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { heroName, title, trail = [] } = body;
  const highlights = trail
    .slice(1, 5)
    .map((item) => item.label)
    .filter(Boolean)
    .join(", ");

  const prompt = [
    `Warm, cozy, magical children's bedtime storybook illustration of a cute little ${heroName} sleeping peacefully.`,
    highlights ? `Magical night scene featuring ${highlights} in the background.` : "Starry night sky with a glowing crescent moon.",
    `Soft painterly watercolor storybook art style, warm golden moonlight and deep indigo sky, gentle lullaby atmosphere, no text, no words, kid-safe.`,
  ].join(" ");

  const encodedPrompt = encodeURIComponent(prompt);
  const seed = Math.floor(Math.random() * 100000);
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=576&seed=${seed}&nologo=true`;

  return NextResponse.json({
    imageUrl,
    prompt,
    title,
  });
}
