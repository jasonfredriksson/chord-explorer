export interface KeyCase {
  tonic: string;
  ring: "major" | "minor";
  label: string;
  modeLabel: string;
  chordsHeading: string;
  chords: string[];
}

export interface ModeCase {
  id: string;
  label: string;
  chordsHeading: string;
  chords: string[];
}

declare global {
  interface Window {
    __oscillatorStarts?: number;
  }
}

export interface TestData {
  app: {
    title: string;
    heading: string;
    defaultTonic: string;
    defaultModeLabel: string;
    defaultChordsHeading: string;
    defaultChords: string[];
  };
  build: {
    commitPattern: string;
  };
  keys: {
    c_major: KeyCase;
    g_major: KeyCase;
    f_major: KeyCase;
    a_minor: KeyCase;
    e_minor: KeyCase;
  };
  modes: {
    dorian: ModeCase;
    mixolydian: ModeCase;
    minor: ModeCase;
  };
  progression: {
    emptyMessage: string;
    firstChord: string;
    secondChord: string;
    popPresetTestId: string;
    popChords: string[];
  };
}
