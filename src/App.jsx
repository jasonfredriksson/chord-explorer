import { useEffect, useMemo, useRef, useState } from "react";
import CircleOfFifths from "./components/CircleOfFifths";
import ChordPalette from "./components/ChordPalette";
import ProgressionBuilder from "./components/ProgressionBuilder";
import { getDiatonicChords, nextDegrees, MODES } from "./theory";
import { playChord, playProgression, stopAudio } from "./audio";

const PRESETS = [
  { label: "Pop (I–V–vi–IV)", degrees: [0, 4, 5, 3], mode: "major" },
  { label: "50s (I–vi–IV–V)", degrees: [0, 5, 3, 4], mode: "major" },
  { label: "Jazz (ii–V–I)", degrees: [1, 4, 0], mode: "major" },
  { label: "Andalusian (i–♭VII–♭VI–v)", degrees: [0, 6, 5, 4], mode: "minor" },
  { label: "Funk (i–IV, Dorian)", degrees: [0, 3, 0, 3], mode: "dorian" },
];

const pillIdle =
  "min-h-11 rounded-full border border-slate-600 px-3.5 py-2 text-xs text-slate-200 transition hover:border-indigo-400 hover:text-white";
const pillActive =
  "min-h-11 rounded-full bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white";

export default function App() {
  const [tonic, setTonic] = useState("C");
  const [mode, setMode] = useState("major");
  const [progression, setProgression] = useState([]);
  const [playingIndex, setPlayingIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(90);
  const [sevenths, setSevenths] = useState(false);
  const cancelRef = useRef(null);
  const playingRef = useRef(false);

  useEffect(() => () => stopAudio(), []);

  const chords = useMemo(
    () => getDiatonicChords(tonic, mode, sevenths),
    [tonic, mode, sevenths]
  );

  const lastChord = progression[progression.length - 1];
  // The last chord may have been added from another key; find its role in the
  // current key (same root pitch class + quality) to compute suggestions.
  const suggestedDegrees = useMemo(() => {
    if (!lastChord) return [];
    const match = chords.find(
      (c) =>
        c.midi[0] % 12 === lastChord.midi[0] % 12 && c.quality === lastChord.quality
    );
    return match ? nextDegrees(match.degree, mode) : [];
  }, [lastChord, chords, mode]);

  const selectKey = (newTonic, newMode) => {
    setTonic(newTonic);
    setMode(newMode);
  };

  const haltPlayback = () => {
    stopAudio();
    cancelRef.current = null;
    playingRef.current = false;
    setIsPlaying(false);
    setPlayingIndex(-1);
  };

  const addChord = (chord) => {
    if (playingRef.current) haltPlayback();
    playChord(chord.midi);
    setProgression((p) => [...p, { ...chord, tonic, mode }]);
  };

  const play = async () => {
    playingRef.current = true;
    setIsPlaying(true);
    try {
      const cancel = await playProgression(progression, bpm, (i) => {
        setPlayingIndex(i);
        if (i === -1) {
          playingRef.current = false;
          setIsPlaying(false);
        }
      });
      if (!playingRef.current) {
        cancel();
        return;
      }
      cancelRef.current = cancel;
    } catch {
      haltPlayback();
    }
  };

  const stop = () => {
    haltPlayback();
  };

  const loadPreset = (preset) => {
    haltPlayback();
    const presetChords = getDiatonicChords(tonic, preset.mode, sevenths);
    setMode(preset.mode);
    setProgression(
      preset.degrees.map((d) => ({ ...presetChords[d], tonic, mode: preset.mode }))
    );
  };

  const toggleSevenths = (checked) => {
    haltPlayback();
    setSevenths(checked);
    setProgression((prev) =>
      prev.map((chord) => {
        if (chord.degree == null || !chord.tonic || !chord.mode) return chord;
        const rebuilt = getDiatonicChords(chord.tonic, chord.mode, checked)[chord.degree];
        return rebuilt ? { ...rebuilt, tonic: chord.tonic, mode: chord.mode } : chord;
      })
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <a
        href="#chord-workspace"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:rounded-lg focus:bg-indigo-500 focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to chord workspace
      </a>
      <div className="mx-auto max-w-6xl px-4 py-8 max-lg:pb-56">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white" data-testid="app-heading">
            Chord <span className="text-indigo-400">Explorer</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Pick a key on the circle, then build progressions from the chords that belong to it.
          </p>
        </header>

        <main className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
          <section className="flex flex-col items-center" aria-label="Key selection">
            <CircleOfFifths tonic={tonic} mode={mode} onSelect={selectKey} />
            <p className="mt-2 max-w-sm text-center text-xs text-slate-400">
              Each step clockwise adds one sharp; counter-clockwise adds one flat. The inner ring
              shows each key's relative minor — same notes, different home base.
            </p>
          </section>

          <section id="chord-workspace" className="flex flex-col gap-4" aria-label="Chord workspace">
            <div className="flex flex-wrap items-center gap-2">
              {Object.entries(MODES).map(([key, m]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`mode-${key}`}
                  aria-pressed={mode === key}
                  onClick={() => setMode(key)}
                  className={mode === key ? pillActive : pillIdle}
                >
                  {m.label}
                </button>
              ))}
              <label className="ml-auto flex min-h-11 cursor-pointer items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  data-testid="sevenths-toggle"
                  checked={sevenths}
                  onChange={(e) => toggleSevenths(e.target.checked)}
                  className="h-4 w-4 accent-indigo-500"
                />
                7th chords
              </label>
            </div>

            <div>
              <h2
                className="mb-2 text-sm font-semibold uppercase tracking-wider text-slate-300"
                data-testid="chords-heading"
              >
                Chords in {tonic} {MODES[mode].label}
              </h2>
              <ChordPalette
                chords={chords}
                mode={mode}
                suggestedDegrees={suggestedDegrees}
                onChordClick={addChord}
              />
              <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
                <span>
                  <span className="text-emerald-300">Tonic</span> = home
                </span>
                <span>
                  <span className="text-amber-300">Subdominant</span> = moving away
                </span>
                <span>
                  <span className="text-rose-300">Dominant</span> = tension, wants to resolve home
                </span>
              </p>
            </div>

            <div>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
                Presets
              </h2>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    data-testid={`preset-${p.degrees.join("-")}-${p.mode}`}
                    onClick={() => loadPreset(p)}
                    className={pillIdle}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <ProgressionBuilder
              progression={progression}
              playingIndex={playingIndex}
              isPlaying={isPlaying}
              bpm={bpm}
              onBpmChange={setBpm}
              onPlay={play}
              onStop={stop}
              onClear={() => {
                haltPlayback();
                setProgression([]);
              }}
              onRemove={(i) => {
                haltPlayback();
                setProgression((p) => p.filter((_, j) => j !== i));
              }}
              onReorder={(from, to) => {
                haltPlayback();
                setProgression((p) => {
                  const next = [...p];
                  const [moved] = next.splice(from, 1);
                  next.splice(to, 0, moved);
                  return next;
                });
              }}
            />
          </section>
        </main>

        <footer className="mt-10 border-t border-slate-800 pt-4 text-xs text-slate-400">
          Build{" "}
          <span data-testid="build-commit" className="font-mono text-slate-300">
            {__BUILD_SHORT_COMMIT__}
          </span>
        </footer>
      </div>
    </div>
  );
}
