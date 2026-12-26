import { useRef, useState } from "react";
import { CIRCLE, MODES, notePc, parentMajorPc } from "../theory";

const CX = 200;
const CY = 200;

function polar(r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
}

function wedgePath(rInner, rOuter, startAngle, endAngle) {
  const [x1, y1] = polar(rOuter, startAngle);
  const [x2, y2] = polar(rOuter, endAngle);
  const [x3, y3] = polar(rInner, endAngle);
  const [x4, y4] = polar(rInner, startAngle);
  return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 0 0 ${x4} ${y4} Z`;
}

function wedgeId(ringMode, index) {
  return `${ringMode}-${index}`;
}

function tonicRingFor(tonic, mode) {
  if (mode === "major" || mode === "minor") return mode;
  // Modal modes keep the tonic letter (C Dorian stays on C). Prefer the major
  // wedge when that letter is a major key so C and Cm are not both selected.
  if (CIRCLE.some((s) => s.major === tonic)) return "major";
  return "minor";
}

export default function CircleOfFifths({ tonic, mode, onSelect }) {
  const isRing = mode === "major" || mode === "minor";
  const tonicRing = tonicRingFor(tonic, mode);
  const selectedIdx = CIRCLE.findIndex((s) =>
    tonicRing === "major" ? s.major === tonic : s.minor === tonic
  );
  // For other modes, highlight the parent major key that lends its notes.
  const parentIdx = isRing
    ? -1
    : CIRCLE.findIndex((s) => notePc(s.major) === parentMajorPc(tonic, mode));

  const defaultFocusRing = tonicRing;
  const defaultFocusIdx = Math.max(selectedIdx, 0);
  const [focusKey, setFocusKey] = useState(wedgeId(defaultFocusRing, defaultFocusIdx));
  const wedgeRefs = useRef({});

  // Neighbors on the circle share 6 of 7 notes; the relative key shares all 7.
  const neighborIdx = selectedIdx >= 0 ? selectedIdx : parentIdx;
  const isNeighbor = (i) =>
    neighborIdx >= 0 &&
    (i === (neighborIdx + 1) % 12 || i === (neighborIdx + 11) % 12);

  const moveFocus = (ringMode, index, ringDelta, indexDelta) => {
    const nextRing = ringDelta ? (ringMode === "major" ? "minor" : "major") : ringMode;
    const nextIndex = (index + indexDelta + 12) % 12;
    const nextId = wedgeId(nextRing, nextIndex);
    setFocusKey(nextId);
    wedgeRefs.current[nextId]?.focus();
  };

  const ring = (ringMode) =>
    CIRCLE.map((slot, i) => {
      const isOuter = ringMode === "major";
      const label = isOuter ? slot.major : slot.minor + "m";
      const key = isOuter ? slot.major : slot.minor;
      const selected = selectedIdx === i && tonicRing === ringMode;
      const relative =
        (isRing && selectedIdx === i && mode !== ringMode) ||
        (parentIdx === i && ringMode === "major");
      const neighbor = isNeighbor(i) && tonicRing === ringMode;
      const start = i * 30 - 15;
      const end = start + 30;
      const rIn = isOuter ? 130 : 78;
      const rOut = isOuter ? 190 : 130;
      const [lx, ly] = polar((rIn + rOut) / 2, i * 30);
      const id = wedgeId(ringMode, i);

      let fill = isOuter ? "fill-slate-800" : "fill-slate-800/60";
      if (selected) fill = "fill-indigo-500";
      else if (relative) fill = "fill-indigo-500/50";
      else if (neighbor) fill = "fill-indigo-500/25";

      const hoverFill = selected ? "group-hover:fill-indigo-400" : "group-hover:fill-indigo-400/70";
      const ringName = ringMode === "major" ? "major" : "minor";

      return (
        <g
          key={ringMode + key}
          ref={(node) => {
            wedgeRefs.current[id] = node;
          }}
          data-testid={`circle-key-${ringMode}-${key}`}
          role="button"
          tabIndex={focusKey === id ? 0 : -1}
          aria-label={`${label} ${ringName}`}
          aria-pressed={selected}
          onClick={() => {
            setFocusKey(id);
            onSelect(key, ringMode);
          }}
          onFocus={() => setFocusKey(id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(key, ringMode);
            } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
              e.preventDefault();
              moveFocus(ringMode, i, e.key === "ArrowDown" ? 1 : 0, e.key === "ArrowRight" ? 1 : 0);
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
              e.preventDefault();
              moveFocus(ringMode, i, e.key === "ArrowUp" ? 1 : 0, e.key === "ArrowLeft" ? -1 : 0);
            }
          }}
          className="group cursor-pointer"
        >
          <path
            d={wedgePath(rIn, rOut, start, end)}
            className={`${fill} stroke-slate-950 transition-colors ${hoverFill} group-focus-visible:stroke-indigo-200 group-focus-visible:[stroke-width:3]`}
            strokeWidth="2"
          />
          <text
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="central"
            className={`pointer-events-none font-semibold ${
              selected ? "fill-white" : "fill-slate-200"
            } ${isOuter ? "text-[17px]" : "text-[13px]"}`}
          >
            {label}
          </text>
        </g>
      );
    });

  return (
    <svg
      viewBox="0 0 400 400"
      className="w-full max-w-105 select-none"
      data-testid="circle-of-fifths"
      role="group"
      aria-label="Circle of fifths"
    >
      {ring("major")}
      {ring("minor")}
      <circle cx={CX} cy={CY} r="76" className="fill-slate-900" />
      <text
        x={CX}
        y={CY - 12}
        textAnchor="middle"
        className="fill-white text-[22px] font-bold"
        data-testid="circle-center-tonic"
      >
        {tonic}
        {mode === "minor" ? "m" : ""}
      </text>
      <text
        x={CX}
        y={CY + 14}
        textAnchor="middle"
        className="fill-slate-300 text-[12px]"
        data-testid="circle-center-mode"
      >
        {MODES[mode].label}
      </text>
      <text x={CX} y={CY + 32} textAnchor="middle" className="fill-slate-400 text-[10px]">
        <tspan x={CX} dy="0">
          {isRing ? "neighbors share" : "borrows the"}
        </tspan>
        <tspan x={CX} dy="12">
          {isRing ? "6 of 7 notes" : "parent key's notes"}
        </tspan>
      </text>
    </svg>
  );
}
