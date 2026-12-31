import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, random, useVideoConfig } from "remotion";
import { loadFont } from "../components/BoxCaptions";
import { auraPulse, type AuraPower } from "../toon/Aura";

const INK = "#1d1413";
const COLORS = ["#7fe3ff", "#ff9bea", "#ffc02e", "#fff04a"];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** 100000 is 1,00,000 */
const indian = (n: number) => Math.round(n).toLocaleString("en-IN");
/** How full the meter is before and after each aura */
const FILL = [0, 0.3, 0.6, 0.93, 1];

/** Lines that shoot toward the middle, as in comics */
const SpeedLines = ({ since, width, height }: { since: number; width: number; height: number }) => {
  const step = Math.floor(since * 15);
  const strong = 0.35 + auraPulse(since) * 0.5;
  return (
    <svg width={width} height={height} style={{ position: "absolute", opacity: strong }}>
      {Array.from({ length: 46 }, (_, i) => {
        const a = ((i + random(`sl${i}-${step}`) * 0.8) / 46) * Math.PI * 2;
        const near = 0.72 + random(`sn${i}-${step}`) * 0.3;
        const w = 0.006 + random(`sw${i}-${step}`) * 0.012;
        const at = (r: number, b: number) => `${width / 2 + Math.cos(b) * r * width * 0.62},${height * 0.54 + Math.sin(b) * r * height * 0.56}`;
        return <polygon key={i} points={`${at(near, a)} ${at(1.7, a - w)} ${at(1.7, a + w)}`} fill="#ffffff" />;
      })}
    </svg>
  );
};

/**
 * The points of an aura moment and the meter under them. `since` counts from the hit, and below 0 the meter only
 * trembles. With power 4 it is too much for the meter: it bursts.
 */
export const AuraScore = ({ score, power, since, lines = true }: { score?: number; power: AuraPower; since: number; lines?: boolean }) => {
  const [handle] = useState(() => delayRender("Score font"));
  useEffect(() => {
    loadFont().then(() => continueRender(handle));
  }, [handle]);
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const hit = since >= 0;
  const color = COLORS[power - 1];
  const last = power === 4;
  const pulse = auraPulse(since);
  const pop = interpolate(since, [0, 0.1, 0.24], [2.6, 0.9, 1], { ...clamp, easing: Easing.out(Easing.quad) }) + pulse * 0.07;
  const count = score === undefined ? 0 : score * interpolate(since, [0.03, 0.5], [0.05, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const text = last && !score ? "∞" : `+${indian(count)}`;
  const size = Math.min(230, 1300 / Math.max(4.4, text.length)) * (last && !score ? 2.1 : 1);
  const full = hit ? interpolate(since, [0.05, 0.4], [FILL[power - 1], FILL[power]], { ...clamp, easing: Easing.out(Easing.back(2)) }) : FILL[power - 1] + (last ? Math.sin(since * 60) * 0.03 + 0.03 : 0);
  const shake = last && !hit ? Math.min(1, since + 2.2) * 9 : 0;
  const broken = last && hit;
  const meter = (
    <>
      <rect x={-300} y={-31} width={600} height={62} rx={31} fill="#2b2140" stroke={INK} strokeWidth={13} />
      <clipPath id="tube">
        <rect x={-293} y={-25} width={586} height={50} rx={25} />
      </clipPath>
      <g clipPath="url(#tube)">
        <rect x={-300} y={-31} width={600 * full} height={62} fill={last ? "#ff3b2f" : color} />
        <rect x={-300} y={-20} width={600 * full} height={12} fill="#ffffff" opacity={0.65} />
      </g>
      {[0.25, 0.5, 0.75].map((k) => (
        <line key={k} x1={-300 + 600 * k} x2={-300 + 600 * k} y1={8} y2={26} stroke={INK} strokeWidth={6} />
      ))}
      <g transform="translate(-316 0)">
        <circle r={52} fill={last ? "#ff3b2f" : color} stroke={INK} strokeWidth={12} />
        <text textAnchor="middle" y={17} fontSize={42} fontWeight={700} fontFamily="'Manjari Story'" fill={INK}>
          ഓറ
        </text>
      </g>
    </>
  );
  const top = height > width ? 0.27 : 0.2;
  return (
    <AbsoluteFill>
      {hit && lines ? <SpeedLines since={since} width={width} height={height} /> : null}
      {hit && since < 0.13 ? <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: 1 - since / 0.13 }} /> : null}
      <svg width={width} height={height} style={{ position: "absolute", overflow: "visible" }}>
        <g transform={`translate(${width / 2 + Math.sin(since * 71) * shake * u} ${height * top + Math.cos(since * 83) * shake * u}) scale(${u})`}>
          {broken
            ? // The two halves and splinters fall out of the picture
              [-1, 1].map((s) => (
                <g key={s} transform={`translate(${s * since * 430} ${since * -260 + since * since * 1500}) rotate(${s * since * 190})`}>
                  <clipPath id={`half${s}`}>
                    <polygon points={s < 0 ? "-420,-90 10,-90 -26,-30 22,0 -18,34 8,90 -420,90" : "420,-90 10,-90 -26,-30 22,0 -18,34 8,90 420,90"} />
                  </clipPath>
                  <g clipPath={`url(#half${s})`}>{meter}</g>
                </g>
              ))
            : meter}
          {broken
            ? Array.from({ length: 18 }, (_, i) => {
                const a = random(`ma${i}`) * Math.PI * 2;
                const v = 380 + random(`mv${i}`) * 620;
                return (
                  <polygon
                    key={i}
                    points="-20,-14 24,-4 -4,22"
                    fill={i % 3 ? "#ffd23c" : "#ff3b2f"}
                    stroke={INK}
                    strokeWidth={7}
                    transform={`translate(${Math.cos(a) * v * since} ${Math.sin(a) * v * since + since * since * 1100}) rotate(${since * 700 * (i % 2 ? 1 : -1)})`}
                  />
                );
              })
            : null}
        </g>
        {hit ? (
          <g transform={`translate(${width / 2} ${height * (top - 0.082)}) rotate(-5) scale(${pop * u})`}>
            <text textAnchor="middle" y={size * 0.35} fontSize={size} fontWeight={900} fontFamily="'Arial Black', 'Segoe UI', sans-serif" fill={color} stroke={INK} strokeWidth={34} paintOrder="stroke" strokeLinejoin="round" transform="translate(9 12)" style={{ fill: INK }}>
              {text}
            </text>
            <text textAnchor="middle" y={size * 0.35} fontSize={size} fontWeight={900} fontFamily="'Arial Black', 'Segoe UI', sans-serif" fill={color} stroke={INK} strokeWidth={26} paintOrder="stroke" strokeLinejoin="round">
              {text}
            </text>
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
