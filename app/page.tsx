"use client";

import { useState } from "react";
import { PixelBuddy } from "@/components/PixelBuddy";
import { StoryCard } from "@/components/StoryCard";
import { TeammateForm } from "@/components/TeammateForm";
import { selectSprite } from "@/lib/sprites";
import { storyBlocks } from "@/lib/story";
import type { Teammate } from "@/lib/types";

function defaultTeammate(): Teammate {
  return {
    name: "",
    pronouns: "",
    accent_hex: "#6C9EFF",
    favorite_spot: "",
    adjective: "",
    noun: "",
    lang: "",
    karaoke: "",
  };
}

function validAccent(hex: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim()) ? hex.trim() : "#6C9EFF";
}

export default function Home() {
  const [teamCount, setTeamCount] = useState(1);
  const [teammates, setTeammates] = useState<Teammate[]>([defaultTeammate()]);
  const [submitted, setSubmitted] = useState(false);

  const updateTeammate = (i: number, t: Teammate) => {
    setTeammates((prev) => {
      const next = [...prev];
      next[i] = t;
      return next;
    });
  };

  const onTeamCountChange = (raw: number) => {
    const n = Math.min(5, Math.max(1, raw));
    setTeamCount(n);
    setTeammates((prev) => {
      if (n > prev.length) {
        return [
          ...prev,
          ...Array.from({ length: n - prev.length }, () => defaultTeammate()),
        ];
      }
      return prev.slice(0, n);
    });
  };

  const startOver = () => {
    setSubmitted(false);
    setTeamCount(1);
    setTeammates([defaultTeammate()]);
  };

  const blocks = submitted ? storyBlocks(teammates) : [];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-3 text-2xl font-bold tracking-tight text-slate-50">
        Mini icebreaker
      </h1>
      <p className="mb-6 text-[1.05rem] leading-relaxed text-slate-300">
        About 3 to 5 minutes. Fill what you want, skip anything. You get a tiny
        pixel buddy per teammate and a silly Cursor-themed blurb you can read
        aloud.
      </p>

      {!submitted ? (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
        >
          <label className="mb-4 block space-y-1">
            <span className="text-sm text-slate-400">How many teammates?</span>
            <input
              type="number"
              min={1}
              max={5}
              className="w-24 rounded-md border border-slate-700 bg-slate-800 p-2 text-slate-100"
              value={teamCount}
              onChange={(e) =>
                onTeamCountChange(parseInt(e.target.value, 10) || 1)
              }
            />
          </label>

          {teammates.map((t, i) => (
            <TeammateForm
              key={i}
              index={i}
              value={t}
              onChange={(next) => updateTeammate(i, next)}
            />
          ))}

          <button
            type="submit"
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white shadow hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            Generate story
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap justify-center gap-4">
            {teammates.map((t, i) => (
              <PixelBuddy
                key={i}
                sprite={selectSprite(t.pronouns)}
                accentHex={validAccent(t.accent_hex)}
                name={t.name.trim() || undefined}
              />
            ))}
          </div>

          <div>
            {blocks.map((b, i) => (
              <StoryCard key={i} title={b.title} html={b.html} />
            ))}
          </div>

          <button
            type="button"
            onClick={startOver}
            className="rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
          >
            Start over
          </button>
        </div>
      )}
    </div>
  );
}
