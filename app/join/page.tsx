"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function JoinSessionPage() {
  const router = useRouter();
  const [code, setCode] = useState("");

  const canJoin = code.length === 4;

  const onJoin = () => {
    if (!canJoin) return;
    router.push(`/s/${code}/pick`);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <Link
        href="/"
        className="mb-6 inline-block text-sm text-indigo-400 hover:text-indigo-300"
      >
        ← Home
      </Link>
      <h1 className="mb-2 text-xl font-bold text-slate-50">Join a session</h1>
      <p className="mb-6 text-sm text-slate-400">
        Enter the four-letter code the host shared.
      </p>

      <label className="mb-6 block space-y-2">
        <span className="text-sm text-slate-400">Session code</span>
        <input
          type="text"
          maxLength={4}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          className="w-full max-w-[12rem] rounded-md border border-slate-700 bg-slate-800 p-3 font-mono text-lg tracking-widest text-slate-100 uppercase"
          value={code}
          onChange={(e) =>
            setCode(e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase())
          }
        />
      </label>

      <button
        type="button"
        disabled={!canJoin}
        onClick={onJoin}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Join
      </button>
    </div>
  );
}
