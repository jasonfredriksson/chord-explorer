import { degreeFunction } from "../theory";

const FN_COLORS = {
  Tonic: "text-emerald-400",
  Subdominant: "text-amber-400",
  Dominant: "text-rose-400",
};

export default function ChordPalette({ chords, mode, suggestedDegrees, onChordClick }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
      {chords.map((chord) => {
        const suggested = suggestedDegrees.includes(chord.degree);
        const fn = degreeFunction(chord.degree, mode);
        return (
          <button
            key={chord.degree}
            data-testid={`chord-card-${chord.degree}`}
            data-suggested={suggested ? "true" : "false"}
            onClick={() => onChordClick(chord)}
            className={`rounded-xl border p-3 text-left transition-all hover:scale-105 hover:border-indigo-400 active:scale-95 ${
              suggested
                ? "border-indigo-400 bg-indigo-500/20 shadow-lg shadow-indigo-500/20"
                : "border-slate-700 bg-slate-800/60"
            }`}
          >
            <div className="text-xs text-slate-400">{chord.roman}</div>
            <div className="text-lg font-bold text-white">{chord.name}</div>
            <div className="text-[10px] text-slate-500">{chord.noteNames.join(" ")}</div>
            <div className={`text-[10px] font-medium ${FN_COLORS[fn]}`}>{fn}</div>
          </button>
        );
      })}
    </div>
  );
}
