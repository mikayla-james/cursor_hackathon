"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PixelBuddy } from "@/components/PixelBuddy";
import { StoryCard } from "@/components/StoryCard";
import { TeammateForm } from "@/components/TeammateForm";
import {
  getSession,
  getTeammates,
  lockSession,
  rowToTeammate,
  submitTeammate,
  teammatesOrderedForStory,
  updateTeammate,
} from "@/lib/db";
import { selectSprite } from "@/lib/sprites";
import { storyBlocks } from "@/lib/story";
import { supabase } from "@/lib/supabase";
import type { Session, Teammate } from "@/lib/types";

function validAccent(hex: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim()) ? hex.trim() : "#6C9EFF";
}

function madlibSnapshot(t: Teammate): string {
  return JSON.stringify({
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
  });
}

function teammateToDraft(t: Teammate): Teammate {
  return {
    name: t.name ?? "",
    pronouns: t.pronouns ?? "",
    accent_hex: t.accent_hex ?? "#6C9EFF",
    favorite_spot: t.favorite_spot ?? "",
    adjective: t.adjective ?? "",
    noun: t.noun ?? "",
    lang: t.lang ?? "",
    karaoke: t.karaoke ?? "",
    animal: t.animal ?? "",
    verb: t.verb ?? "",
    goal: t.goal ?? "",
  };
}

function mergeTeammateList(prev: Teammate[], row: Teammate): Teammate[] {
  const next = [...prev];
  const idx = next.findIndex((t) => t.slot === row.slot);
  if (idx === -1) {
    next.push(row);
  } else {
    next[idx] = { ...next[idx], ...row };
  }
  return next.sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
}

type SessionRoomInnerProps = {
  code: string;
  slot: number;
};

function SessionRoomInner({ code, slot }: SessionRoomInnerProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [teammates, setTeammates] = useState<Teammate[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Teammate | null>(null);
  const [storyMode, setStoryMode] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [locking, setLocking] = useState(false);

  const lastSaved = useRef<string>("");

  const myRow = useMemo(
    () => teammates.find((t) => t.slot === slot),
    [teammates, slot],
  );
  const mySubmitted = myRow?.submitted ?? false;

  useEffect(() => {
    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function init() {
      setLoadError(null);
      try {
        const s = await getSession(code);
        if (cancelled) return;
        if (!s) {
          setLoadError("Session not found");
          return;
        }
        setSession(s);
        const rows = await getTeammates(s.id);
        if (cancelled) return;
        setTeammates(rows);
        if (s.locked) {
          setStoryMode(true);
        } else {
          const slotOk =
            Number.isInteger(slot) &&
            slot >= 1 &&
            slot <= s.team_size;
          const mine = rows.find((t) => t.slot === slot);
          if (mine && slotOk) {
            const d = teammateToDraft(mine);
            setDraft(d);
            lastSaved.current = madlibSnapshot(d);
          }
        }

        channel = supabase
          .channel(`session:${s.id}`)
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: "teammates",
              filter: `session_id=eq.${s.id}`,
            },
            (payload) => {
              if (payload.eventType === "DELETE") {
                void getTeammates(s.id).then((r) => {
                  if (!cancelled) setTeammates(r);
                });
                return;
              }
              const raw = payload.new as Record<string, unknown> | undefined;
              if (!raw) return;
              const row = rowToTeammate(raw);
              setTeammates((prev) => mergeTeammateList(prev, row));
            },
          )
          .on(
            "postgres_changes",
            {
              event: "UPDATE",
              schema: "public",
              table: "sessions",
              filter: `id=eq.${s.id}`,
            },
            (payload) => {
              const row = payload.new as Record<string, unknown> | undefined;
              if (!row) return;
              if (row.locked) {
                setSession((prev) =>
                  prev ? { ...prev, locked: true } : prev,
                );
                setStoryMode(true);
                void getTeammates(s.id).then((r) => {
                  if (!cancelled) setTeammates(r);
                });
              }
            },
          )
          .subscribe();
      } catch (e) {
        if (!cancelled) {
          setLoadError(
            e instanceof Error ? e.message : "Failed to load session",
          );
        }
      }
    }

    void init();

    return () => {
      cancelled = true;
      if (channel) void supabase.removeChannel(channel);
    };
  }, [code, slot]);

  useEffect(() => {
    if (!session || storyMode || mySubmitted || !draft) return;
    const snap = madlibSnapshot(draft);
    if (snap === lastSaved.current) return;
    const tid = setTimeout(() => {
      void updateTeammate(session.id, slot, {
        name: draft.name,
        pronouns: draft.pronouns,
        accent_hex: draft.accent_hex,
        favorite_spot: draft.favorite_spot,
        adjective: draft.adjective,
        noun: draft.noun,
        lang: draft.lang,
        karaoke: draft.karaoke,
        animal: draft.animal,
        verb: draft.verb,
        goal: draft.goal,
      })
        .then(() => {
          lastSaved.current = snap;
        })
        .catch((e) => {
          setActionError(
            e instanceof Error ? e.message : "Could not save changes",
          );
        });
    }, 500);
    return () => clearTimeout(tid);
  }, [draft, session, slot, storyMode, mySubmitted]);

  const onSubmitClick = useCallback(async () => {
    if (!session) return;
    setActionError(null);
    try {
      await submitTeammate(session.id, slot);
      setTeammates((prev) =>
        prev.map((t) =>
          t.slot === slot ? { ...t, submitted: true } : t,
        ),
      );
    } catch (e) {
      setActionError(
        e instanceof Error ? e.message : "Could not submit",
      );
    }
  }, [session, slot]);

  const onGenerateStory = useCallback(async () => {
    if (!session) return;
    setActionError(null);
    setLocking(true);
    try {
      await lockSession(session.id);
    } catch (e) {
      setActionError(
        e instanceof Error ? e.message : "Could not generate story",
      );
    } finally {
      setLocking(false);
    }
  }, [session]);

  const allSubmitted =
    !!session &&
    teammates.length >= session.team_size &&
    teammates.every((t) => t.submitted);

  const storyCards = useMemo(() => {
    if (!storyMode || teammates.length === 0) return [];
    return storyBlocks(teammatesOrderedForStory(teammates));
  }, [storyMode, teammates]);

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-lg text-slate-200">{loadError}</p>
        <Link
          href="/"
          className="mt-4 inline-block text-sm text-indigo-400 hover:text-indigo-300"
        >
          ← Home
        </Link>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center text-slate-400">
        Loading session…
      </div>
    );
  }

  const invalidSlot =
    !Number.isInteger(slot) || slot < 1 || slot > session.team_size;

  if (invalidSlot) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-lg text-slate-200">This slot is not valid.</p>
        <Link
          href={`/s/${session.code}/pick`}
          className="mt-4 inline-block text-sm text-indigo-400 hover:text-indigo-300"
        >
          Pick a slot
        </Link>
      </div>
    );
  }

  if (storyMode) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-2 text-2xl font-bold text-slate-50">Your story</h1>
        <p className="mb-6 text-sm text-slate-400">Session {session.code}</p>

        <div className="mb-8 flex flex-wrap justify-center gap-4">
          {teammatesOrderedForStory(teammates).map((t, i) => (
            <PixelBuddy
              key={i}
              sprite={selectSprite(t.pronouns)}
              accentHex={validAccent(t.accent_hex)}
              name={t.name.trim() || undefined}
            />
          ))}
        </div>

        <div>
          {storyCards.map((b, i) => (
            <StoryCard key={i} title={b.title} html={b.html} />
          ))}
        </div>

        <Link
          href="/"
          className="mt-6 inline-block rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
        >
          Start over
        </Link>
      </div>
    );
  }

  const isHost = slot === 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">Session</h1>
          <p className="text-sm text-slate-400">
            Code <span className="font-mono text-slate-200">{session.code}</span>{" "}
            · Your slot <span className="font-mono">{slot}</span>
          </p>
        </div>
        <Link
          href={`/s/${session.code}/pick`}
          className="text-sm text-indigo-400 hover:text-indigo-300"
        >
          Change slot
        </Link>
      </div>

      {actionError ? (
        <p className="mb-4 text-sm text-red-400" role="alert">
          {actionError}
        </p>
      ) : null}

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          {draft ? (
            <>
              <TeammateForm
                index={slot - 1}
                value={draft}
                onChange={setDraft}
                disabled={mySubmitted}
              />
              {mySubmitted ? (
                <p className="text-sm font-medium text-emerald-400">
                  Submitted ✓
                </p>
              ) : (
                <button
                  type="button"
                  onClick={onSubmitClick}
                  className="rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white hover:bg-indigo-500"
                >
                  Submit
                </button>
              )}
            </>
          ) : (
            <p className="text-slate-400">Loading your form…</p>
          )}
        </div>

        <aside className="w-full shrink-0 rounded-xl border border-white/10 bg-white/5 p-4 lg:max-w-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
            Team status
          </h2>
          <ul className="space-y-2 text-sm text-slate-200">
            {Array.from({ length: session.team_size }, (_, i) => {
              const n = i + 1;
              const row = teammates.find((t) => t.slot === n);
              const name = (row?.name ?? "").trim();
              const submitted = row?.submitted ?? false;
              const tail = submitted
                ? `${name || "Teammate"} ✓`
                : name
                  ? `${name} · waiting`
                  : "waiting";
              return (
                <li key={n}>
                  Slot {n} — {tail}
                </li>
              );
            })}
          </ul>

          {isHost ? (
            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="mb-2 text-xs text-slate-500">
                {allSubmitted
                  ? "All ready"
                  : "Not everyone submitted yet (you can still generate)."}
              </p>
              <button
                type="button"
                disabled={locking}
                onClick={onGenerateStory}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {locking ? "Generating…" : "Generate Story"}
              </button>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function SessionGate() {
  const params = useParams();
  const searchParams = useSearchParams();
  const code = String(params.code ?? "").toUpperCase();
  const slot = parseInt(searchParams.get("slot") ?? "", 10);
  const key = `${code}-${Number.isFinite(slot) ? slot : "x"}`;
  return <SessionRoomInner key={key} code={code} slot={slot} />;
}

export default function SessionCodePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12 text-center text-slate-400">
          Loading session…
        </div>
      }
    >
      <SessionGate />
    </Suspense>
  );
}
