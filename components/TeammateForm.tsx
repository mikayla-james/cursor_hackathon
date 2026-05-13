import type { Teammate } from "@/lib/types";

type TeammateFormProps = {
  index: number;
  value: Teammate;
  onChange: (t: Teammate) => void;
  disabled?: boolean;
};

const inputClass =
  "w-full rounded-md border border-slate-700 bg-slate-800 p-2 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50";

export function TeammateForm({
  index,
  value,
  onChange,
  disabled = false,
}: TeammateFormProps) {
  const patch = (partial: Partial<Teammate>) =>
    onChange({ ...value, ...partial });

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
            disabled={disabled}
            value={value.name}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">Pronouns</span>
          <input
            type="text"
            className={inputClass}
            disabled={disabled}
            placeholder="she/her, he/him, they/them, any..."
            value={value.pronouns}
            onChange={(e) => patch({ pronouns: e.target.value })}
          />
        </label>
        <label className="flex flex-col space-y-1">
          <span className="text-sm text-slate-400">Accent color (pixels)</span>
          <input
            type="color"
            disabled={disabled}
            className="h-10 w-full max-w-[120px] cursor-pointer rounded-md border border-slate-700 bg-slate-800 p-1 disabled:cursor-not-allowed disabled:opacity-50"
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
            disabled={disabled}
            value={value.favorite_spot}
            onChange={(e) => patch({ favorite_spot: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">An adjective</span>
          <input
            type="text"
            className={inputClass}
            disabled={disabled}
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
            disabled={disabled}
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
            disabled={disabled}
            value={value.lang}
            onChange={(e) => patch({ lang: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">Go-to karaoke song</span>
          <input
            type="text"
            className={inputClass}
            disabled={disabled}
            placeholder="or the song stuck in your head"
            value={value.karaoke}
            onChange={(e) => patch({ karaoke: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">An animal</span>
          <input
            type="text"
            className={inputClass}
            disabled={disabled}
            placeholder="axolotl, ferret, walrus, otter..."
            value={value.animal}
            onChange={(e) => patch({ animal: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">A verb (present tense)</span>
          <input
            type="text"
            className={inputClass}
            disabled={disabled}
            placeholder="skip, negotiate, yodel, sprint..."
            value={value.verb}
            onChange={(e) => patch({ verb: e.target.value })}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm text-slate-400">Your goal for tonight</span>
          <input
            type="text"
            className={inputClass}
            disabled={disabled}
            placeholder="could be silly or sincere"
            value={value.goal}
            onChange={(e) => patch({ goal: e.target.value })}
          />
        </label>
      </div>
    </section>
  );
}
