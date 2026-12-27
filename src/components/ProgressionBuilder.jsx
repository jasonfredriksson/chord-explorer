import { useEffect, useRef, useState } from "react";

const DRAG_THRESHOLD = 8;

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
  const pointerDrag = useRef(null);
  const skipClick = useRef(false);
  const chipRefs = useRef([]);
  const pendingFocus = useRef(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const playingChord = playingIndex >= 0 ? progression[playingIndex] : null;

  useEffect(() => {
    if (pendingFocus.current == null) return;
    chipRefs.current[pendingFocus.current]?.focus();
    pendingFocus.current = null;
  }, [progression]);

  const finishReorder = (to) => {
    if (dragFrom.current !== null && dragFrom.current !== to) {
      onReorder(dragFrom.current, to);
    }
    dragFrom.current = null;
    setDragOverIndex(null);
  };

  return (
    <div
      className="rounded-2xl border border-slate-800 bg-slate-900 p-4 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:max-h-[46vh] max-lg:overflow-y-auto max-lg:rounded-none max-lg:border-x-0 max-lg:border-b-0 max-lg:bg-slate-950 max-lg:pb-[max(1rem,env(safe-area-inset-bottom))]"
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
              aria-valuetext={`${bpm} BPM`}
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

      <p className="sr-only" aria-live="polite" data-testid="playback-status">
        {playingChord ? `Playing ${playingChord.name}` : isPlaying ? "Starting playback" : ""}
      </p>

      {progression.length === 0 ? (
        <p
          className="py-6 text-center text-sm text-slate-400"
          data-testid="progression-empty"
        >
          <span className="lg:hidden">Tap chords above to add them here.</span>
          <span className="hidden lg:inline">
            Click chords above to build a progression — highlighted chords are the natural next
            steps. Drag chords to reorder them.
          </span>
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {progression.map((chord, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                type="button"
                draggable
                ref={(node) => {
                  chipRefs.current[i] = node;
                }}
                data-testid={`progression-chord-${i}`}
                aria-label={`${chord.name}, ${chord.roman}. Click to remove. Use Left and Right arrows to reorder.`}
                onDragStart={() => (dragFrom.current = i)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverIndex(i);
                }}
                onDragLeave={() => setDragOverIndex(null)}
                onDrop={() => finishReorder(i)}
                onDragEnd={() => {
                  dragFrom.current = null;
                  setDragOverIndex(null);
                }}
                onPointerDown={(e) => {
                  // Mouse reordering stays on HTML5 drag-and-drop; touch and pen
                  // use pointer events because mobile browsers skip dragstart.
                  if (e.pointerType === "mouse") return;
                  pointerDrag.current = {
                    from: i,
                    x: e.clientX,
                    y: e.clientY,
                    active: false,
                  };
                }}
                onPointerMove={(e) => {
                  const drag = pointerDrag.current;
                  if (!drag) return;
                  const dx = e.clientX - drag.x;
                  const dy = e.clientY - drag.y;
                  if (!drag.active && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
                  drag.active = true;
                  skipClick.current = true;
                  dragFrom.current = drag.from;
                  const target = document.elementFromPoint(e.clientX, e.clientY);
                  const chip = target?.closest("[data-testid^='progression-chord-']");
                  if (!chip) return;
                  const over = Number(chip.getAttribute("data-testid")?.split("-").pop());
                  if (!Number.isNaN(over)) setDragOverIndex(over);
                }}
                onPointerUp={(e) => {
                  const drag = pointerDrag.current;
                  pointerDrag.current = null;
                  if (!drag?.active) return;
                  const target = document.elementFromPoint(e.clientX, e.clientY);
                  const chip = target?.closest("[data-testid^='progression-chord-']");
                  const over = chip
                    ? Number(chip.getAttribute("data-testid")?.split("-").pop())
                    : NaN;
                  if (!Number.isNaN(over)) finishReorder(over);
                  else {
                    dragFrom.current = null;
                    setDragOverIndex(null);
                  }
                }}
                onPointerCancel={() => {
                  pointerDrag.current = null;
                  dragFrom.current = null;
                  setDragOverIndex(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft" && i > 0) {
                    e.preventDefault();
                    pendingFocus.current = i - 1;
                    onReorder(i, i - 1);
                  } else if (e.key === "ArrowRight" && i < progression.length - 1) {
                    e.preventDefault();
                    pendingFocus.current = i + 1;
                    onReorder(i, i + 1);
                  }
                }}
                onClick={() => {
                  if (skipClick.current) {
                    skipClick.current = false;
                    return;
                  }
                  onRemove(i);
                }}
                title="Drag to reorder · click to remove · arrow keys move the chord"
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
