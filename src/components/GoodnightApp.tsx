"use client";

import React, { useEffect, useState, useRef } from "react";
import { HERO_POOL, HeroCharacter, StoryChoice } from "@/data/characters";
import {
  BookOpen,
  Sparkles,
  Volume2,
  Square,
  Save,
  Copy,
  Printer,
  RotateCcw,
  Trash2,
  X,
  Image as ImageIcon,
} from "lucide-react";

interface SavedStory {
  id: number;
  title: string;
  date: string;
  trail: StoryChoice[];
  paragraphs: string[];
  imageUrl?: string | null;
}

const TOTAL_STEPS = 5;
const STORAGE_KEY = "goodnight_adventure_stories_v4";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function GoodnightApp() {
  const [screen, setScreen] = useState<"picker" | "story" | "finale">("picker");
  const [heroes, setHeroes] = useState<HeroCharacter[]>([]);
  const [selectedHero, setSelectedHero] = useState<HeroCharacter | null>(null);
  const [step, setStep] = useState(1);
  const [trail, setTrail] = useState<StoryChoice[]>([]);
  const [paragraphs, setParagraphs] = useState<string[]>([]);
  const [currentText, setCurrentText] = useState("");
  const [choices, setChoices] = useState<StoryChoice[]>([]);
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [aiSource, setAiSource] = useState<"gemini" | "fallback" | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [savedStories, setSavedStories] = useState<SavedStory[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const starsRef = useRef<
    Array<{ left: string; top: string; size: number; dur: string; delay: string }>
  >([]);

  useEffect(() => {
    setHeroes(shuffle(HERO_POOL).slice(0, 20));
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSavedStories(JSON.parse(raw));
    } catch {
      // ignore
    }
    starsRef.current = Array.from({ length: 55 }, () => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}\%`, size: Math.random() * 2.5 + 1.2, dur: `${(Math.random() * 4 + 2.5).toFixed(1)}s`,
      delay: `${(Math.random() * 5).toFixed(1)}s`, })); return () => stopSpeaking(); }, []);  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(null), 2600); }  function stopSpeaking() { if (typeof window !== "undefined" && "speechSynthesis" in window) { window.speechSynthesis.cancel(); } setIsSpeaking(false); }  function toggleSpeak(text: string) { if (typeof window === "undefined" \vert{}\vert{} !("speechSynthesis" in window)) { showToast("Read aloud isn't supported in this browser."); return; } if (isSpeaking) { stopSpeaking(); return; } window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = 0.88; u.pitch = 1.02; u.onend = () => setIsSpeaking(false); u.onerror = () => setIsSpeaking(false); setIsSpeaking(true); window.speechSynthesis.speak(u); }  async function generateIllustration( hero: HeroCharacter, storyTitle: string, storyTrail: StoryChoice[], storyParagraphs: string[] ) { setImageLoading(true); try { const res = await fetch("/api/story-image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ heroName: hero.name, title: storyTitle, trail: storyTrail, paragraphs: storyParagraphs, }), }); const data = await res.json(); if (data.imageUrl) { setImageUrl(data.imageUrl); } } catch { setImageUrl(null); } finally { setImageLoading(false); } }  async function fetchStep( hero: HeroCharacter, nextStep: number, prevParagraphs: string[], chosen: StoryChoice \vert{} null, currentTrail: StoryChoice[] ) { stopSpeaking(); setLoading(true); const firstPlaceLabel = currentTrail[1]?.label; try { const res = await fetch("/api/story-step", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hero, step: nextStep, history: prevParagraphs, chosenOption: chosen, firstPlaceLabel, }), }); const data = await res.json(); const allParagraphs = [...prevParagraphs, data.storyText]; setStep(nextStep); setCurrentText(data.storyText); setParagraphs(allParagraphs); setChoices(data.choices \vert{}\vert{} []); setAiSource(data.source \vert{}\vert{} "fallback"); if (nextStep === TOTAL_STEPS) { const finalTitle = data.title \vert{}\vert{} `Little ${hero.name}'s Goodnight Story`;
        setTitle(finalTitle);
        setScreen("finale");
        generateIllustration(hero, finalTitle, currentTrail, allParagraphs);
      }
    } catch {
      showToast("Oops! Could not weave the next page. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function startAdventure(hero: HeroCharacter) {
    const initialTrail: StoryChoice[] = [{ emoji: hero.emoji, label: hero.name }];
    setSelectedHero(hero);
    setTrail(initialTrail);
    setParagraphs([]);
    setCurrentText("");
    setChoices([]);
    setTitle("");
    setImageUrl(null);
    setImageLoading(false);
    setIsSaved(false);
    setScreen("story");
    fetchStep(hero, 1, [], null, initialTrail);
  }

  function pickChoice(choice: StoryChoice) {
    if (!selectedHero || loading) return;
    const nextTrail = [...trail, choice];
    setTrail(nextTrail);
    fetchStep(selectedHero, step + 1, paragraphs, choice, nextTrail);
  }

  function goHome() {
    stopSpeaking();
    setHeroes(shuffle(HERO_POOL).slice(0, 20));
    setScreen("picker");
  }

  function saveCurrentStory() {
    if (isSaved) {
      showToast("Already saved to your library! ✨");
      return;
    }
    const entry: SavedStory = {
      id: Date.now(),
      title,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      trail,
      paragraphs,
      imageUrl,
    };
    const next = [entry, ...savedStories];
    setSavedStories(next);
    setIsSaved(true);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    showToast("Saved to My Stories! 📚");
  }

  function deleteStory(id: number) {
    const next = savedStories.filter((s) => s.id !== id);
    setSavedStories(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function copyStory() {
    const emojiLine = trail.map((t) => t.emoji).join(" → ");
    const full = `${title}\n${emojiLine}\n\n${paragraphs.join("\n\n")}`;
    navigator.clipboard
      .writeText(full)
      .then(() => showToast("Story copied to clipboard! 📋"))
      .catch(() => showToast("Could not copy automatically."));
  }

  return (
    <div className="relative min-h-screen">
      {/* Starry sky */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden no-print">
        {starsRef.current.map((s, idx) => (
          <div
            key={idx}
            className="absolute rounded-full bg-[#FFF9DB] star-twinkle opacity-70"
            style={
              {
                left: s.left,
                top: s.top,
                width: `${s.size}px`, height: `${s.size}px`,
                "--dur": s.dur,
                "--delay": s.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-5 py-6 pb-16 min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between gap-4 mb-8 flex-wrap no-print">
          <button
            onClick={goHome}
            className="flex items-center gap-3 text-left group"
          >
            <svg width="46" height="46" viewBox="0 0 64 64" fill="none">
              <rect
                width="64"
                height="64"
                rx="18"
                fill="#1F2A5A"
                stroke="rgba(255,209,102,0.45)"
                strokeWidth="2"
              />
              <path
                d="M38 14C29.7 14 23 20.7 23 29C23 37.3 29.7 44 38 44C40.7 44 43.2 43.3 45.4 42C43.1 46.8 38.2 50 32.5 50C24.5 50 18 43.5 18 35.5C18 27.5 24.5 21 32.5 21C34.4 21 36.3 21.4 38 22.1C36.8 19.6 36.8 16.5 38 14Z"
                fill="#FFD166"
              />
              <circle cx="45" cy="21" r="2.6" fill="#FFF3B0" />
              <circle cx="49" cy="29" r="1.8" fill="#C8B6FF" />
              <circle cx="28" cy="36" r="1.6" fill="#1A1423" />
              <path
                d="M30 40C31.5 41.3 33.5 41.3 35 40"
                stroke="#1A1423"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <div className="font-display text-2xl font-semibold text-moon-gold leading-tight">
                Goodnight Adventure
              </div>
              <div className="text-xs font-semibold text-[#CFD6EA]">
                Illustrated AI Bedtime Stories
              </div>
            </div>
          </button>

          <div className="flex items-center gap-3">
            {aiSource && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 border border-white/15 text-[#FFE599]">
                <Sparkles className="w-3.5 h-3.5" />
                {aiSource === "gemini" ? "Live Gemini AI" : "Demo Story Engine"}
              </span>
            )}
            <button
              onClick={() => setLibraryOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-display text-sm bg-white/10 hover:bg-white/15 border border-white/15 transition"
            >
              <BookOpen className="w-4 h-4 text-moon-gold" />
              My Stories
              <span className="bg-moon-gold text-[#1A1423] text-xs font-bold px-2 py-0.5 rounded-full">
                {savedStories.length}
              </span>
            </button>
          </div>
        </header>

        {/* SCREEN: HERO PICKER */}
        {screen === "picker" && (
          <section className="space-y-6">
            <div className="text-center space-y-3">
              <h1 className="font-display text-3xl sm:text-5xl font-semibold">
                Who is going on{" "}
                <span className="text-moon-gold">tonight’s adventure</span>?
              </h1>
              <p className="text-[#CFD6EA] text-lg max-w-xl mx-auto">
                Pick a cozy friend below. Together, we’ll weave a sweet 5-step
                bedtime story with a custom storybook illustration at the end.
              </p>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => setHeroes(shuffle(HERO_POOL).slice(0, 20))}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-display bg-white/10 hover:bg-white/15 border border-white/15 transition"
              >
                <Sparkles className="w-4 h-4 text-moon-gold" />
                Shuffle Heroes
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3.5">
              {heroes.map((h) => (
                <button
                  key={h.name}
                  onClick={() => startAdventure(h)}
                  className="bg-[#192248]/80 hover:bg-[#263263]/95 border border-white/10 hover:border-moon-gold rounded-2xl p-4 flex flex-col items-center gap-1.5 transition hover:-translate-y-1 shadow-lg"
                >
                  <span className="text-4xl drop-shadow">{h.emoji}</span>
                  <span className="font-display text-sm text-[#F8F9FA]">
                    {h.name}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* SCREEN: STORY LOOP */}
        {screen === "story" && (
          <section className="space-y-6">
            <div className="text-center space-y-2">
              <div className="flex justify-center gap-2.5 flex-wrap">
                {Array.from({ length: TOTAL_STEPS }, (_, i) => (
                  <span
                    key={i}
                    className={`text-2xl transition-all ${
                      i + 1 <= step
                        ? "opacity-100 scale-110 drop-shadow-[0_0_8px_rgba(255,209,102,0.85)]"
                        : "opacity-25 scale-90"
                    }`}
                  >
                    ⭐
                  </span>
                ))}
              </div>
              <div className="font-display text-sm text-[#FFE599]">
                Step {step} of {TOTAL_STEPS}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 bg-white/5 border border-white/10 rounded-full px-5 py-2 mx-auto w-fit max-w-full">
              {trail.map((item, idx) => (
                <React.Fragment key={idx}>
                  <span className="text-xl" title={item.label}>
                    {item.emoji}
                  </span>
                  {idx < trail.length - 1 && (
                    <span className="text-xs text-[#CFD6EA]/60">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className="bg-[#192248]/80 border border-moon-gold/25 rounded-3xl p-7 sm:p-9 shadow-2xl backdrop-blur-md text-center space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-display text-sm px-3.5 py-1 rounded-full bg-moon-gold/15 text-moon-gold">
                  Chapter {step}
                </span>
                <button
                  onClick={() => toggleSpeak(currentText)}
                  disabled={loading || !currentText}
                  className={`inline-flex items-center gap
