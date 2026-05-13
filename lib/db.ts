import { generateCode } from "./session";
import { supabase } from "./supabase";
import type { Session, Teammate } from "./types";

const DEFAULT_ACCENT = "#6C9EFF";

function emptyTeammateFields(): Omit<
  Teammate,
  "id" | "session_id" | "slot" | "submitted"
> {
  return {
    name: "",
    pronouns: "",
    accent_hex: DEFAULT_ACCENT,
    favorite_spot: "",
    adjective: "",
    noun: "",
    lang: "",
    karaoke: "",
    animal: "",
    verb: "",
    goal: "",
  };
}

function isDefaultRow(t: Teammate): boolean {
  const e = emptyTeammateFields();
  return (
    (t.name ?? "").trim() === e.name &&
    (t.pronouns ?? "").trim() === e.pronouns &&
    normalizeAccent(t.accent_hex) === normalizeAccent(e.accent_hex) &&
    (t.favorite_spot ?? "").trim() === e.favorite_spot &&
    (t.adjective ?? "").trim() === e.adjective &&
    (t.noun ?? "").trim() === e.noun &&
    (t.lang ?? "").trim() === e.lang &&
    (t.karaoke ?? "").trim() === e.karaoke &&
    (t.animal ?? "").trim() === e.animal &&
    (t.verb ?? "").trim() === e.verb &&
    (t.goal ?? "").trim() === e.goal
  );
}

function normalizeAccent(hex: string): string {
  const h = (hex ?? "").trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(h) ? h : DEFAULT_ACCENT.toLowerCase();
}

export function rowToTeammate(row: Record<string, unknown>): Teammate {
  return {
    id: String(row.id ?? ""),
    session_id: String(row.session_id ?? ""),
    slot: Number(row.slot ?? 0),
    submitted: Boolean(row.submitted),
    name: String(row.name ?? ""),
    pronouns: String(row.pronouns ?? ""),
    accent_hex: String(row.accent_hex ?? DEFAULT_ACCENT),
    favorite_spot: String(row.favorite_spot ?? ""),
    adjective: String(row.adjective ?? ""),
    noun: String(row.noun ?? ""),
    lang: String(row.lang ?? ""),
    karaoke: String(row.karaoke ?? ""),
    animal: String(row.animal ?? ""),
    verb: String(row.verb ?? ""),
    goal: String(row.goal ?? ""),
  };
}

function sessionRowToSession(row: Record<string, unknown>): Session {
  return {
    id: String(row.id),
    code: String(row.code),
    team_size: Number(row.team_size ?? 1),
    locked: Boolean(row.locked),
  };
}

export async function createSession(
  teamSize: number,
): Promise<{ code: string }> {
  const n = Math.min(5, Math.max(1, teamSize));
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateCode();
    const { data: sessionRow, error: sErr } = await supabase
      .from("sessions")
      .insert({ code, team_size: n, locked: false })
      .select("id")
      .single();

    if (sErr) {
      if (sErr.code === "23505" || sErr.message?.includes("duplicate")) {
        continue;
      }
      throw sErr;
    }

    const sessionId = String(sessionRow.id);
    const teammateRows = Array.from({ length: n }, (_, i) => ({
      session_id: sessionId,
      slot: i + 1,
      ...emptyTeammateFields(),
      submitted: false,
    }));

    const { error: tErr } = await supabase.from("teammates").insert(teammateRows);
    if (tErr) throw tErr;

    return { code };
  }
  throw new Error("Could not create a unique session code after several tries.");
}

export async function getSession(code: string): Promise<Session | null> {
  const c = code.trim().toUpperCase();
  const { data, error } = await supabase
    .from("sessions")
    .select("id, code, team_size, locked")
    .eq("code", c)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return sessionRowToSession(data as Record<string, unknown>);
}

export async function getTeammates(sessionId: string): Promise<Teammate[]> {
  const { data, error } = await supabase
    .from("teammates")
    .select(
      "id, session_id, slot, name, pronouns, accent_hex, favorite_spot, adjective, noun, lang, karaoke, animal, verb, goal, submitted",
    )
    .eq("session_id", sessionId)
    .order("slot", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((r) => rowToTeammate(r as Record<string, unknown>));
}

export async function claimedSlots(sessionId: string): Promise<number[]> {
  const teammates = await getTeammates(sessionId);
  return claimedSlotsFromRows(teammates);
}

export function claimedSlotsFromRows(teammates: Teammate[]): number[] {
  const seen = new Set<number>();
  for (const t of teammates) {
    if (t.submitted || !isDefaultRow(t)) {
      const s = t.slot;
      if (typeof s === "number" && s >= 1) seen.add(s);
    }
  }
  return [...seen].sort((a, b) => a - b);
}

export type TeammateUpdateFields = Partial<
  Pick<
    Teammate,
    | "name"
    | "pronouns"
    | "accent_hex"
    | "favorite_spot"
    | "adjective"
    | "noun"
    | "lang"
    | "karaoke"
    | "animal"
    | "verb"
    | "goal"
  >
>;

export async function updateTeammate(
  sessionId: string,
  slot: number,
  fields: TeammateUpdateFields,
): Promise<void> {
  const payload: Record<string, string> = {};
  if (fields.name !== undefined) payload.name = fields.name;
  if (fields.pronouns !== undefined) payload.pronouns = fields.pronouns;
  if (fields.accent_hex !== undefined) payload.accent_hex = fields.accent_hex;
  if (fields.favorite_spot !== undefined)
    payload.favorite_spot = fields.favorite_spot;
  if (fields.adjective !== undefined) payload.adjective = fields.adjective;
  if (fields.noun !== undefined) payload.noun = fields.noun;
  if (fields.lang !== undefined) payload.lang = fields.lang;
  if (fields.karaoke !== undefined) payload.karaoke = fields.karaoke;
  if (fields.animal !== undefined) payload.animal = fields.animal;
  if (fields.verb !== undefined) payload.verb = fields.verb;
  if (fields.goal !== undefined) payload.goal = fields.goal;

  if (Object.keys(payload).length === 0) return;

  const { error } = await supabase
    .from("teammates")
    .update(payload)
    .eq("session_id", sessionId)
    .eq("slot", slot);

  if (error) throw error;
}

export async function submitTeammate(
  sessionId: string,
  slot: number,
): Promise<void> {
  const { error } = await supabase
    .from("teammates")
    .update({ submitted: true })
    .eq("session_id", sessionId)
    .eq("slot", slot);

  if (error) throw error;
}

export async function lockSession(sessionId: string): Promise<void> {
  const { error } = await supabase
    .from("sessions")
    .update({ locked: true })
    .eq("id", sessionId);

  if (error) throw error;
}

/** Strip DB-only fields and sort by slot for story generation. */
export function teammatesOrderedForStory(teammates: Teammate[]): Teammate[] {
  return [...teammates]
    .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))
    .map((t) => ({
      name: t.name,
      pronouns: t.pronouns,
      accent_hex: t.accent_hex,
      favorite_spot: t.favorite_spot,
      adjective: t.adjective,
      noun: t.noun,
      lang: t.lang,
      karaoke: t.karaoke,
      animal: t.animal,
      verb: t.verb,
      goal: t.goal,
    }));
}
