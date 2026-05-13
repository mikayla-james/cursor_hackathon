import type { Teammate } from "./types";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function strong(s: string): string {
  return `<strong>${escapeHtml(s)}</strong>`;
}

const FALLBACKS: Teammate = {
  name: "friend",
  pronouns: "",
  accent_hex: "#6C9EFF",
  favorite_spot: "somewhere in Cambridge",
  adjective: "small",
  noun: "thing",
  lang: "their favorite language",
  karaoke: "a song they will not name",
};

function withFallbacks(t: Teammate): Teammate {
  const pick = (v: string, fb: string) => (v.trim() ? v.trim() : fb);
  return {
    name: pick(t.name, FALLBACKS.name),
    pronouns: t.pronouns.trim(),
    accent_hex: pick(t.accent_hex, FALLBACKS.accent_hex),
    favorite_spot: pick(t.favorite_spot, FALLBACKS.favorite_spot),
    adjective: pick(t.adjective, FALLBACKS.adjective),
    noun: pick(t.noun, FALLBACKS.noun),
    lang: pick(t.lang, FALLBACKS.lang),
    karaoke: pick(t.karaoke, FALLBACKS.karaoke),
  };
}

const LANDMARKS = [
  "the Red Line",
  "Memorial Drive",
  "the Kendall T plaza",
  "the Moderna lobby",
] as const;

const N_WORDS = ["", "One", "Two", "Three", "Four", "Five"] as const;

function formatNameList(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0]!;
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]!}`;
}

export function storyBlocks(
  teammates: Teammate[],
): { title: string; html: string }[] {
  if (teammates.length === 0) return [];

  const tm = teammates.map(withFallbacks);
  const blocks: { title: string; html: string }[] = [];

  const t0 = tm[0]!;
  blocks.push({
    title: "Where it begins",
    html:
      `Tonight ${strong(t0.name)} walks out of ${strong(t0.favorite_spot)} ` +
      `with a ${strong(`${t0.adjective} ${t0.noun}`)} in one pocket and the legendary ` +
      `${strong(t0.noun)} of ${strong(t0.lang)} in the other. ` +
      `${strong(t0.karaoke)} is stuck in their head, which feels correct. ` +
      `The plan is simple: ride the Red Line, find Moderna, learn something, build something.`,
  });

  for (let idx = 1; idx < tm.length; idx++) {
    const t = tm[idx]!;
    const landmark = LANDMARKS[(idx - 1) % LANDMARKS.length]!;
    const useA = (idx - 1) % 2 === 0;
    const body = useA
      ? `By the time the crew reaches ${strong(landmark)}, ${strong(t.name)} is already there, fresh from ${strong(t.favorite_spot)}. They have been thinking about a ${strong(`${t.adjective} ${t.noun}`)} for most of the afternoon, which is the kind of thing that happens when you write ${strong(t.lang)} for a living. ${strong(t.karaoke)} is playing somewhere in their head.`
      : `Somewhere along ${strong(landmark)}, ${strong(t.name)} falls into step, fresh from ${strong(t.favorite_spot)}. They are carrying a ${strong(`${t.adjective} ${t.noun}`)}, possibly metaphorical, and the quiet confidence of someone whose first language to machines is ${strong(t.lang)}. Their walk-up song is ${strong(t.karaoke)}, which is the kind of thing that announces itself.`;
    blocks.push({
      title: "A friend on the way",
      html: body,
    });
  }

  let atDoor =
    "The crew reaches Moderna's lobby. Laptops bloom open on every flat surface. The pizza boxes give off a holy steam. ";

  if (tm.length === 1) {
    const only = tm[0]!;
    atDoor += `${strong(only.name)}'s ${strong(only.noun)} comes up and everyone agrees it might actually be the best one. `;
  } else {
    for (let i = 0; i < tm.length; i++) {
      const t = tm[i]!;
      const pat = i % 3;
      if (pat === 0) {
        atDoor += `Someone makes a joke about the ${strong(t.noun)}. `;
      } else if (pat === 1) {
        atDoor += `Someone else mentions the ${strong(t.noun)}. `;
      } else {
        atDoor += `${strong(t.name)}'s ${strong(t.noun)} comes up and everyone agrees it might actually be the best one. `;
      }
    }
  }

  const last = tm[tm.length - 1]!;
  atDoor += `Somewhere in the room, very quietly, someone is still humming ${strong(last.karaoke)}.`;
  blocks.push({ title: "At the door", html: atDoor });

  const n = tm.length;
  const nWord = N_WORDS[n] ?? String(n);
  const sIfPlural = n === 1 ? "" : "s";
  const nameListInner = formatNameList(tm.map((t) => escapeHtml(t.name)));
  const eachOther = n === 1 ? "themselves" : "each other";

  blocks.push({
    title: "The build",
    html:
      `Eric Ma wraps up. Cursor opens. ${strong(nWord)} small pixel friend${sIfPlural} flicker awake on the side of the screen, ready to point at things. The point of the night isn't winning. It's that <strong>${nameListInner}</strong> showed up, found ${eachOther}, and tried something on purpose. The credits roll later. The story keeps going.`,
  });

  return blocks;
}
