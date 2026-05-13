import type { Teammate } from "@/lib/types";

type TeammateFormProps = {
  index: number;
  value: Teammate;
  onChange: (t: Teammate) => void;
};

const inputClass =
  "w-full rounded-md border border-slate-700 bg-slate-800 p-2 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500";

export function TeammateForm({ index, value, onChange }: TeammateFormProps) {
  const patch = (partial: Partial<Teammate>) => onChange({ ...value, ...partial });

  return (
    <section className="mb-6 space-y-3">
      <h3 className="text-lg font-semibold text-slate-200">
        Teammate {index + 1}
      </h3>
      <div className="space-y-3">
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">Name</span>
          <input
            type="text"
            className={inputClass}
            value={value.name}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">Pronouns</span>
          <input
            type="text"
            className={inputClass}
            placeholder="she/her, he/him, they/them, any..."
            value={value.pronouns}
            onChange={(e) => patch({ pronouns: e.target.value })}
          />
        </label>
        <label className="flex flex-col space-y-1">
          <span className="text-sm text-slate-400">Accent color (pixels)</span>
          <input
            type="color"
            className="h-10 w-full max-w-[120px] cursor-pointer rounded-md border border-slate-700 bg-slate-800 p-1"
            value={
              /^#[0-9A-Fa-f]{6}$/.test(value.accent_hex.trim())
                ? value.accent_hex.trim()
                : "#6C9EFF"
            }
            onChange={(e) => patch({ accent_hex: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">
            Favorite Boston-area cafe or restaurant
          </span>
          <input
            type="text"
            className={inputClass}
            value={value.favorite_spot}
            onChange={(e) => patch({ favorite_spot: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">An adjective</span>
          <input
            type="text"
            className={inputClass}
            placeholder="glittery, suspicious..."
            value={value.adjective}
            onChange={(e) => patch({ adjective: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">A noun</span>
          <input
            type="text"
            className={inputClass}
            placeholder="accordion, lamp, otter..."
            value={value.noun}
            onChange={(e) => patch({ noun: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">Preferred coding language</span>
          <input
            type="text"
            className={inputClass}
            value={value.lang}
            onChange={(e) => patch({ lang: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">Go-to karaoke song</span>
          <input
            type="text"
            className={inputClass}
            placeholder="or the song stuck in your head"
            value={value.karaoke}
            onChange={(e) => patch({ karaoke: e.target.value })}
          />
        </label>
      </div>
    </section>
  );
}
