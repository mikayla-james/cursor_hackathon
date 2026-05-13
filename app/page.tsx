import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-3 text-2xl font-bold tracking-tight text-slate-50">
        Mini icebreaker
      </h1>
      <p className="mb-8 text-[1.05rem] leading-relaxed text-slate-300">
        About 3 to 5 minutes. Fill what you want, skip anything. You get a tiny
        pixel buddy per teammate and a silly Cursor-themed blurb you can read
        aloud.
      </p>

      <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
        <Link
          href="/create"
          className="rounded-xl border border-indigo-500/40 bg-indigo-600/90 px-6 py-4 text-center text-lg font-semibold text-white shadow-lg shadow-indigo-900/30 transition hover:bg-indigo-500"
        >
          Create a session
        </Link>
        <Link
          href="/join"
          className="rounded-xl border border-slate-600 bg-slate-800/90 px-6 py-4 text-center text-lg font-semibold text-slate-100 transition hover:bg-slate-800"
        >
          Join a session
        </Link>
      </div>
    </div>
  );
}
