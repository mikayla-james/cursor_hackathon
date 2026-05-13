"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSession } from "@/lib/db";

export default function CreateSessionPage() {
  const router = useRouter();
  const [teamSize, setTeamSize] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onCreate = async () => {
    setError(null);
    setLoading(true);
    try {
      const { code } = await createSession(teamSize);
      router.push(`/s/${code}?slot=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create session");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <Link
        href="/"
        className="mb-6 inline-block text-sm text-indigo-400 hover:text-indigo-300"
      >
        ← Home
      </Link>
      <h1 className="mb-2 text-xl font-bold text-slate-50">Create a session</h1>
      <p className="mb-6 text-sm text-slate-400">
        Pick how many teammate slots (1–5). You&apos;ll land in slot 1 as host.
      </p>

      <label className="mb-6 block space-y-2">
        <span className="text-sm text-slate-400">Team size</span>
        <input
          type="number"
          min={1}
          max={5}
          className="w-24 rounded-md border border-slate-700 bg-slate-800 p-2 text-slate-100"
          value={teamSize}
          onChange={(e) =>
            setTeamSize(Math.min(5, Math.max(1, parseInt(e.target.value, 10) || 1)))
          }
        />
      </label>

      {error ? (
        <p className="mb-4 text-sm text-red-400" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        disabled={loading}
        onClick={onCreate}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
      >
        {loading ? "Creating…" : "Create"}
      </button>
    </div>
  );
}
