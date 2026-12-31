import { AbsoluteFill, Easing, interpolate, useVideoConfig } from "remotion";

/** Comic star with a few words, for the moment something happens. It pops up and stays. */
export const Burst = ({ text, x = 0.5, y = 0.42, from = 0.45, wide, t }: { text: string; x?: number; y?: number; from?: number; wide?: boolean; t: number }) => {
  const { width, height } = useVideoConfig();
  if (t < from) return null;
  const pop = interpolate(t, [from, from + 0.22], [0.2, 1], { easing: Easing.out(Easing.back(2.6)), extrapolateRight: "clamp" });
  const unit = Math.min(width, height) / 1080;
  if (wide)
    return (
      <AbsoluteFill>
        <div
          style={{
            position: "absolute", left: x * width, top: y * height, whiteSpace: "nowrap", padding: `${22 * unit}px ${40 * unit}px`,
            transform: `translate(-50%, -50%) rotate(-3deg) scale(${pop})`, background: "#ffd91f", color: "#1d1413",
            border: `${8 * unit}px solid #1d1413`, borderRadius: 18 * unit, boxShadow: `${10 * unit}px ${12 * unit}px 0 #1d1413`,
            font: `700 ${74 * unit}px 'Manjari Story', 'Nirmala UI', 'Segoe UI Emoji', sans-serif`,
          }}
        >
          {text}
        </div>
      </AbsoluteFill>
    );
  const points = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 0.76 : 1;
    return `${Math.cos(a) * 250 * r},${Math.sin(a) * 150 * r}`;
  }).join(" ");
  return (
    <AbsoluteFill>
      <svg
        viewBox="-270 -170 540 340"
        style={{ position: "absolute", left: x * width - 270 * unit, top: y * height - 170 * unit, width: 540 * unit, height: 340 * unit, transform: `rotate(-7deg) scale(${pop})` }}
      >
        <polygon points={points} fill="#ffd91f" stroke="#1d1413" strokeWidth={9} strokeLinejoin="round" />
        <text textAnchor="middle" y={28} fontSize={Math.min(96, 560 / [...text].length)} fontWeight={900} fontFamily="'Segoe UI', 'Nirmala UI', sans-serif" fill="#d8231c" stroke="#ffffff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
          {text}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
