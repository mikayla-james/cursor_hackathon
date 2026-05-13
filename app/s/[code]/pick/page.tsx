"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  claimedSlotsFromRows,
  getSession,
  getTeammates,
  rowToTeammate,
} from "@/lib/db";
import { supabase } from "@/lib/supabase";
import type { Session, Teammate } from "@/lib/types";

export default function PickSlotPage() {
  const params = useParams();
  const router = useRouter();
  const code = String(params.code ?? "").toUpperCase();

  const [session, setSession] = useState<Session | null | undefined>(
    undefined,
  );
  const [teammates, setTeammates] = useState<Teammate[]>([]);
  const [error, setError] = useState<string | null>(null);

  const claimed = useMemo(
    () => claimedSlotsFromRows(teammates),
    [teammates],
  );

  useEffect(() => {
    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function load() {
      setError(null);
      try {
        const s = await getSession(code);
        if (cancelled) return;
        if (!s) {
          setSession(null);
          return;
        }
        setSession(s);
        const rows = await getTeammates(s.id);
        if (cancelled) return;
        setTeammates(rows);

        channel = supabase
          .channel(`pick:${s.id}`)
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
              const row = payload.new as Record<string, unknown>;
              if (!row) return;
              const mapped = rowToTeammate(row);
              if (!mapped.slot) return;
              setTeammates((prev) => {
                const next = [...prev];
                const idx = next.findIndex((t) => t.slot === mapped.slot);
                if (idx === -1) next.push(mapped);
                else next[idx] = { ...next[idx], ...mapped };
                return next.sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0));
              });
            },
          )
          .subscribe();
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load session");
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
      if (channel) void supabase.removeChannel(channel);
    };
  }, [code]);

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8">
        <Link href="/join" className="text-sm text-indigo-400 hover:text-indigo-300">
          ← Back
        </Link>
        <p className="mt-6 text-red-400">{error}</p>
      </div>
    );
  }

  if (session === undefined) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 text-center text-slate-400">
        Loading…
      </div>
    );
  }

  if (session === null) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8">
        <Link href="/join" className="text-sm text-indigo-400 hover:text-indigo-300">
          ← Back
        </Link>
        <p className="mt-6 text-lg text-slate-200">Session not found.</p>
      </div>
    );
  }

  const s = session;

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <Link href="/join" className="text-sm text-indigo-400 hover:text-indigo-300">
        ← Back
      </Link>
      <h1 className="mt-4 text-xl font-bold text-slate-50">
        Pick a slot · {s.code}
      </h1>
      <p className="mt-2 text-sm text-slate-400">
        Choose an open slot. Taken slots update live.
      </p>

      <ul className="mt-6 space-y-3">
        {Array.from({ length: s.team_size }, (_, i) => {
          const n = i + 1;
          const isClaimed = claimed.includes(n);
          const row = teammates.find((t) => t.slot === n);
          const submitted = row?.submitted ?? false;

          if (isClaimed) {
            return (
              <li
                key={n}
                className="flex items-center justify-between rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-3 text-slate-500"
              >
                <span>Slot {n} — taken</span>
                {submitted ? (
                  <span className="text-emerald-500/90" aria-label="Submitted">
                    ✓
                  </span>
                ) : null}
              </li>
            );
          }

          return (
            <li key={n}>
              <button
                type="button"
                onClick={() => router.push(`/s/${s.code}?slot=${n}`)}
                className="w-full rounded-xl border border-indigo-500/40 bg-slate-800/80 px-4 py-3 text-left font-medium text-slate-100 transition hover:border-indigo-400 hover:bg-slate-800"
              >
                Slot {n} — join here
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
