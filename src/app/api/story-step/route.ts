import { NextRequest, NextResponse } from "next/server";
import { generateFallbackStep, StoryStepResponse } from "@/data/mockStoryEngine";
import { HeroCharacter, StoryChoice } from "@/data/characters";

interface RequestBody {
  hero: HeroCharacter;
  step: number;
  history: string[];
  chosenOption?: StoryChoice | null;
  firstPlaceLabel?: string;
}

export async function POST(req: NextRequest) {
  let body: RequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { hero, step, history = [], chosenOption = null, firstPlaceLabel } = body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return NextResponse.json(generateFallbackStep(hero, step, chosenOption, firstPlaceLabel));
  }

  const pacingInstruction =
    step === 1
      ? "Gentle magical beginning. Calm curiosity, soft evening light."
      : step === 2
      ? "Cozy friendly discovery in a peaceful magical place."
      : step === 3
      ? "Meeting a kind friend or enjoying a calm lullaby moment."
      : step === 4
      ? "Winding down toward bedtime. Heading home, gentle yawning, getting sleepy and snug."
      : "Final bedtime ending. The hero falls peacefully asleep under the stars. Wish them goodnight.";

  const systemPrompt = `You are a warm, soothing children's bedtime storyteller for ages 4-8.
Rules:
- Strictly kid-safe: NO violence, NO scary monsters, NO sadness, NO loud excitement.
- Write 2 to 3 short, lyrical sentences in simple English.
- Current step: ${step} of 5. Pacing: ${pacingInstruction}
- ${step < 5 ? "End with a gentle question inviting the child to pick what happens next." : "End peacefully wishing goodnight. Also provide a short cozy title."}
- Return ONLY valid JSON matching the exact schema.`;

  const userPrompt = `Hero: ${hero.emoji} Little ${hero.name}
Step: ${step} of 5
${chosenOption ? `Child just chose: ${chosenOption.emoji} ${chosenOption.label}` : "This is the very start of the story."}
Story so far: ${history.slice(-3).join(" ") || "None yet."}

Return JSON with:
{
  "storyText": "2-3 soothing sentences",
  "title": "${step === 5 ? "Short cozy story title" : ""}",
  "choices": ${
    step < 5
      ? `[{ "emoji": "one relevant emoji", "label": "1-2 word label" }, ... exactly 3 choices]`
      : "[]"
  }
}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.85,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error("Empty Gemini response");

    const parsed = JSON.parse(rawText);
    const result: StoryStepResponse = {
      storyText: String(parsed.storyText || ""),
      title: step === 5 ? String(parsed.title || `Little ${hero.name}'s Goodnight Story`) : undefined,
      choices:
        step < 5 && Array.isArray(parsed.choices) && parsed.choices.length === 3
          ? parsed.choices.map((c: StoryChoice) => ({
              emoji: String(c.emoji || "✨"),
              label: String(c.label || "Magic Path"),
            }))
          : [],
      source: "gemini",
    };

    if (!result.storyText || (step < 5 && result.choices.length !== 3)) {
      throw new Error("Invalid structured output");
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("Falling back to mock story engine:", err);
    return NextResponse.json(generateFallbackStep(hero, step, chosenOption, firstPlaceLabel));
  }
}
