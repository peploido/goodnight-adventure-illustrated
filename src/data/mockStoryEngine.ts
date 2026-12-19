import { HeroCharacter, StoryChoice } from "./characters";

export interface StoryStepResponse {
  storyText: string;
  title?: string;
  choices: StoryChoice[];
  source: "gemini" | "fallback";
}

const STEP_CHOICES: StoryChoice[][] = [
  // After Step 1
  [
    { emoji: "🌲", label: "Whispering Woods" },
    { emoji: "🌈", label: "Rainbow Bridge" },
    { emoji: "☁️", label: "Cloud Castle" },
  ],
  // After Step 2
  [
    { emoji: "🍄", label: "Glow Mushrooms" },
    { emoji: "🛶", label: "Silver Boat" },
    { emoji: "🎈", label: "Sky Balloon" },
  ],
  // After Step 3
  [
    { emoji: "🧁", label: "Honey Tea" },
    { emoji: "🔥", label: "Warm Campfire" },
    { emoji: "🎐", label: "Paper Lantern" },
  ],
  // After Step 4 (leads to bedtime finale)
  [
    { emoji: "🛏️", label: "Soft Bed" },
    { emoji: "🌙", label: "Night Light" },
    { emoji: "🧸", label: "Plush Friend" },
  ],
];

export function generateFallbackStep(
  hero: HeroCharacter,
  step: number,
  chosen?: StoryChoice | null,
  firstPlaceLabel?: string
): StoryStepResponse {
  const name = `Little ${hero.name}`;
  const label = chosen?.label || "Starry Garden";

  if (step === 1) {
    return {
      storyText: `As the first silver stars blinked awake in the indigo sky, ${name} stretched softly and listened to the evening breeze. Tonight felt extra gentle, like a warm secret waiting beyond the garden gate. Where should ${name} begin this bedtime journey?`,
      choices: STEP_CHOICES[0],
      source: "fallback",
    };
  }
  if (step === 2) {
    return {
      storyText: `${name} tiptoed happily toward the ${label}, where everything glowed with a calm golden shimmer. Fireflies drifted like tiny lanterns to light the way. Soon, three cozy surprises appeared ahead. Which one calls to ${name}?`,
      choices: STEP_CHOICES[1],
      source: "fallback",
    };
  }
  if (step === 3) {
    return {
      storyText: `At the ${label}, gentle music floated through the air, slow and soothing like a lullaby. A sleepy little sparrow smiled and whispered that the moon was smiling down on kind friends tonight. What warm comfort should ${name} enjoy next?`,
      choices: STEP_CHOICES[2],
      source: "fallback",
    };
  }
  if (step === 4) {
    return {
      storyText: `Wrapped in the peace of the ${label}, ${name} gave a tiny, contented yawn. Home was just around the corner, quiet and snug under the velvet sky. One last cozy comfort awaits before drifting off to sleep. Which one?`,
      choices: STEP_CHOICES[3],
      source: "fallback",
    };
  }

  return {
    storyText: `With the ${label} close by, ${name}'s eyes grew heavy and warm. The moon smiled softly through the window, wrapping the whole room in golden calm. Everything was safe, everything was peaceful, and ${name} drifted gently into the sweetest dreams. Goodnight, ${name}. Goodnight, stars. 🌙`,
    title: `${name} and the ${firstPlaceLabel || "Starry Night"}`,
    choices: [],
    source: "fallback",
  };
}
