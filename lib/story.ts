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
  animal: "a small animal",
  verb: "walk",
  goal: "see what happens",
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
    animal: pick(t.animal, FALLBACKS.animal),
    verb: pick(t.verb, FALLBACKS.verb),
    goal: pick(t.goal, FALLBACKS.goal),
  };
}

const N_WORDS = ["", "One", "Two", "Three", "Four", "Five"] as const;
const N_WORDS_LOWER = ["", "one", "two", "three", "four", "five"] as const;

function formatNameList(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0]!;
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]!}`;
}

function introForTeammate(index: number, t: Teammate): { title: string; html: string } {
  const style = index % 5;
  if (style === 0) {
    return {
      title: "Breaking news",
      html:
        `Breaking: at approximately 6:47 PM, sources confirm that ${strong(t.name)} was seen ${strong(t.verb)}ing out of ${strong(t.favorite_spot)} carrying what witnesses describe as a "${strong(`${t.adjective} ${t.noun}`)}" and reportedly accompanied by a single ${strong(t.animal)}. When questioned, they cited an unspecified affinity for ${strong(t.lang)} and refused to comment further, except to confirm that ${strong(t.karaoke)} was, in their words, "absolutely playing." Officials say their objective for the evening is to ${strong(t.goal)}. The public is advised to remain calm.`,
    };
  }
  if (style === 1) {
    return {
      title: "From the dating app",
      html:
        `${strong(t.name)}, ${strong(t.lang)} enthusiast, recently spotted at ${strong(t.favorite_spot)}. Likes: long walks (often ${strong(t.verb)}ing), ${strong(t.karaoke)} at unreasonable volumes, and one specific ${strong(t.animal)} that may or may not be metaphorical. Currently carrying: a ${strong(`${t.adjective} ${t.noun}`)}. Looking for: someone who won't ask too many questions about it. Tonight's goal: ${strong(t.goal)}. Swipe right if you also believe in low-stakes destiny.`,
    };
  }
  if (style === 2) {
    return {
      title: "Coming this fall",
      html:
        `In a world where ${strong(t.lang)} has gone quiet... one programmer dares to ${strong(t.verb)} out of ${strong(t.favorite_spot)}... armed only with a ${strong(`${t.adjective} ${t.noun}`)}... and accompanied by a single, determined ${strong(t.animal)}. They said it couldn't be done. They were probably right. But ${strong(t.name)} has a plan, a playlist (track one: ${strong(t.karaoke)}), and exactly one objective: ${strong(t.goal)}. Coming this fall, to a hackathon near you.`,
    };
  }
  if (style === 3) {
    return {
      title: "An internal monologue",
      html:
        `It started, as these things do, at ${strong(t.favorite_spot)}. ${strong(t.name)} had the ${strong(`${t.adjective} ${t.noun}`)}. They had the ${strong(t.animal)}. They had ${strong(t.karaoke)} stuck in their head like a curse. Nobody asked them to ${strong(t.verb)}, but here we are. ${strong(t.lang)} taught them everything they needed to know about surviving a Tuesday. The plan was always the same: ride the Red Line, find the building, ${strong(t.goal)}. Easier said. Always easier said.`,
    };
  }
  return {
    title: "Once upon a Tuesday",
    html:
      `Once upon a Tuesday, ${strong(t.name)} went ${strong(t.verb)}ing out of ${strong(t.favorite_spot)}. In their hands: one ${strong(`${t.adjective} ${t.noun}`)}. By their side: a small ${strong(t.animal)}. The ${strong(t.animal)} did not seem to mind being there. Together they hummed ${strong(t.karaoke)}, because that was the song. ${strong(t.name)} spoke ${strong(t.lang)} to computers and to the ${strong(t.animal)} (the ${strong(t.animal)} understood approximately none of it). And off they went, with one thought between them: ${strong(t.goal)}. The End. (For now.)`,
  };
}

export function storyBlocks(
  teammates: Teammate[],
): { title: string; html: string }[] {
  if (teammates.length === 0) return [];

  const tm = teammates.map(withFallbacks);
  const blocks: { title: string; html: string }[] = [];

  for (let i = 0; i < tm.length; i++) {
    blocks.push(introForTeammate(i, tm[i]!));
  }

  const n = tm.length;
  const nLower = N_WORDS_LOWER[n] ?? String(n);
  let convergence = "";
  if (n === 1) {
    convergence +=
      "Inside the Moderna lobby, one figure walks in alone. Laptops bloom open on every flat surface. The pizza boxes give off a holy steam. ";
    const only = tm[0]!;
    convergence += `${strong(only.name)}'s ${strong(only.noun)} comes up and everyone agrees it might actually be the best one.`;
  } else {
    convergence += `Inside the Moderna lobby, ${nLower} figures spot each other across the room and recognize the look: people about to do a thing on purpose. Laptops bloom open on every flat surface. The pizza boxes give off a holy steam. `;
    for (let i = 0; i < tm.length; i++) {
      const t = tm[i]!;
      const pat = i % 3;
      if (pat === 0) {
        convergence += ` Someone makes a joke about ${strong(t.name)}'s ${strong(t.noun)}.`;
      } else if (pat === 1) {
        convergence += ` Someone else mentions ${strong(t.name)}'s ${strong(t.noun)}.`;
      } else {
        convergence += ` ${strong(t.name)}'s ${strong(t.noun)} comes up and everyone agrees it might actually be the best one.`;
      }
    }
  }

  const last = tm[tm.length - 1]!;
  convergence += ` Somewhere in the room, very quietly, someone is still humming ${strong(last.karaoke)}.`;
  blocks.push({ title: "At Moderna", html: convergence });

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
