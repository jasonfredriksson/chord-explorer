import { degreeFunction } from "../theory";

const FN_COLORS = {
  Tonic: "text-emerald-300",
  Subdominant: "text-amber-300",
  Dominant: "text-rose-300",
};

export default function ChordPalette({ chords, mode, suggestedDegrees, onChordClick }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {chords.map((chord, index) => {
        const suggested = suggestedDegrees.includes(chord.degree);
        const fn = degreeFunction(chord.degree, mode);
        const lastOnMobile = index === chords.length - 1;
        return (
          <button
            key={chord.degree}
            type="button"
            data-testid={`chord-card-${chord.degree}`}
            data-suggested={suggested ? "true" : "false"}
            aria-label={`${chord.roman} ${chord.name} ${chord.noteNames.join(" ")} ${fn}. Add to progression${suggested ? ". Suggested next chord" : ""}`}
            onClick={() => onChordClick(chord)}
            className={`min-h-24 rounded-xl border p-3 text-left transition-colors hover:border-indigo-400 active:bg-slate-800 lg:px-2 ${
              lastOnMobile ? "col-span-2 sm:col-span-1" : ""
            } ${
              suggested
                ? "border-indigo-400 bg-indigo-500/20 shadow-lg shadow-indigo-500/20"
                : "border-slate-700 bg-slate-800/60"
            }`}
          >
            <div className="text-xs font-medium text-slate-300">{chord.roman}</div>
            {' '}
            <div className="text-lg font-bold tracking-tight text-white">{chord.name}</div>
            {' '}
            <div className="mt-0.5 text-xs leading-snug text-slate-300">{chord.noteNames.join(" ")}</div>
            {' '}
            <div className={`mt-0.5 text-[11px] font-medium leading-tight ${FN_COLORS[fn]}`}>{fn}</div>
          </button>
        );
      })}
    </div>
  );
}
