type PixelBuddyProps = {
  sprite: string[];
  accentHex: string;
  name?: string;
};

const FACE = "#f3d9c6";
const HAIR = "#4a2e1a";

export function PixelBuddy({ sprite, accentHex, name }: PixelBuddyProps) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="inline-flex flex-col rounded-xl p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)] sm:p-2.5"
        style={{
          background: "linear-gradient(145deg, #1e2230 0%, #12141c 100%)",
        }}
      >
        {sprite.map((row, ri) => (
          <div key={ri} className="flex">
            {row.split("").map((code, ci) => {
              let bg = "transparent";
              if (code === "2") bg = accentHex;
              if (code === "3") bg = FACE;
              if (code === "5") bg = HAIR;
              return (
                <div
                  key={ci}
                  className="h-2 w-2 shrink-0 [image-rendering:pixelated] sm:h-2.5 sm:w-2.5"
                  style={{ backgroundColor: bg }}
                />
              );
            })}
          </div>
        ))}
      </div>
      {name ? (
        <span className="max-w-[11rem] text-center text-sm text-slate-400 break-words">
          {name}
        </span>
      ) : null}
    </div>
  );
}
