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

export default function CircleOfFifths({ tonic, mode, onSelect }) {
  const isRing = mode === "major" || mode === "minor";
  const selectedIdx = isRing
    ? CIRCLE.findIndex((s) => (mode === "major" ? s.major === tonic : s.minor === tonic))
    : -1;
  // For other modes, highlight the parent major key that lends its notes.
  const parentIdx = isRing
    ? -1
    : CIRCLE.findIndex((s) => notePc(s.major) === parentMajorPc(tonic, mode));

  // Neighbors on the circle share 6 of 7 notes; the relative key shares all 7.
  const isNeighbor = (i) =>
    selectedIdx >= 0 &&
    (i === (selectedIdx + 1) % 12 || i === (selectedIdx + 11) % 12);

  const ring = (ringMode) =>
    CIRCLE.map((slot, i) => {
      const isOuter = ringMode === "major";
      const label = isOuter ? slot.major : slot.minor + "m";
      const key = isOuter ? slot.major : slot.minor;
      const selected = selectedIdx === i && mode === ringMode;
      const relative =
        (selectedIdx === i && isRing && mode !== ringMode) ||
        (parentIdx === i && ringMode === "major");
      const neighbor = isNeighbor(i) && mode === ringMode;
      const start = i * 30 - 15;
      const end = start + 30;
      const rIn = isOuter ? 130 : 78;
      const rOut = isOuter ? 190 : 130;
      const [lx, ly] = polar((rIn + rOut) / 2, i * 30);

      let fill = isOuter ? "fill-slate-800" : "fill-slate-800/60";
      if (selected) fill = "fill-indigo-500";
      else if (relative) fill = "fill-indigo-500/40";
      else if (neighbor) fill = "fill-indigo-500/20";

      return (
        <g
          key={ringMode + key}
          data-testid={`circle-key-${ringMode}-${key}`}
          onClick={() => onSelect(key, ringMode)}
          className="cursor-pointer group"
        >
          <path
            d={wedgePath(rIn, rOut, start, end)}
            className={`${fill} stroke-slate-950 transition-colors group-hover:fill-indigo-400/70`}
            strokeWidth="2"
          />
          <text
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="central"
            className={`pointer-events-none font-semibold ${
              selected ? "fill-white" : "fill-slate-300"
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
        className="fill-slate-400 text-[12px]"
        data-testid="circle-center-mode"
      >
        {MODES[mode].label}
      </text>
      <text x={CX} y={CY + 34} textAnchor="middle" className="fill-slate-500 text-[10px]">
        {isRing ? "neighbors share 6 of 7 notes" : "borrows the highlighted major key's notes"}
      </text>
    </svg>
  );
}
