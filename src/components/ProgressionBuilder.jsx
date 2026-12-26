import { useRef, useState } from "react";

export default function ProgressionBuilder({
  progression,
  playingIndex,
  isPlaying,
  bpm,
  onBpmChange,
  onPlay,
  onStop,
  onClear,
  onRemove,
  onReorder,
}) {
  const dragFrom = useRef(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  return (
    <div
      className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
      data-testid="progression-builder"
    >
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Your progression
        </h2>
        <div className="flex w-full flex-wrap items-center gap-3 sm:ml-auto sm:w-auto">
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span className="tabular-nums">{bpm} BPM</span>
            <input
              type="range"
              min="50"
              max="180"
              value={bpm}
              aria-label="Tempo in BPM"
              onChange={(e) => onBpmChange(Number(e.target.value))}
              className="h-11 w-28 accent-indigo-500 sm:h-auto sm:w-24"
            />
          </label>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              data-testid="play-progression"
              onClick={isPlaying ? onStop : onPlay}
              disabled={progression.length === 0}
              aria-label={isPlaying ? "Stop progression" : "Play progression"}
              className="min-h-11 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-50"
            >
              {isPlaying ? "Stop" : "Play"}
            </button>
            <button
              type="button"
              data-testid="clear-progression"
              onClick={onClear}
              disabled={progression.length === 0}
              className="min-h-11 rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-200 transition hover:border-slate-400 disabled:opacity-50"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {progression.length === 0 ? (
        <p
          className="py-6 text-center text-sm text-slate-400"
          data-testid="progression-empty"
        >
          Click chords above to build a progression — highlighted chords are the natural next
          steps. Drag chords to reorder them.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {progression.map((chord, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                type="button"
                draggable
                data-testid={`progression-chord-${i}`}
                aria-label={`Remove ${chord.name} from progression`}
                onDragStart={() => (dragFrom.current = i)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIndex(i);
                }}
                onDragLeave={() => setDragOverIndex(null)}
                onDrop={() => {
                  if (dragFrom.current !== null && dragFrom.current !== i) {
                    onReorder(dragFrom.current, i);
                  }
                  dragFrom.current = null;
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  dragFrom.current = null;
                  setDragOverIndex(null);
                }}
                onClick={() => onRemove(i)}
                title="Drag to reorder · click to remove"
                className={`group relative min-h-12 cursor-grab rounded-xl border px-4 py-2 pr-5 pt-3 transition active:cursor-grabbing ${
                  playingIndex === i
                    ? "border-indigo-400 bg-indigo-500/30 shadow-lg shadow-indigo-500/30"
                    : dragOverIndex === i
                      ? "border-indigo-400 bg-slate-800 ring-2 ring-indigo-400/50"
                      : "border-slate-700 bg-slate-800"
                }`}
              >
                <div className="text-xs text-slate-300">{chord.roman}</div>
                <div className="font-bold text-white">{chord.name}</div>
                <span
                  aria-hidden="true"
                  className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] text-white"
                >
                  ×
                </span>
              </button>
              {i < progression.length - 1 && (
                <span className="text-slate-500" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
