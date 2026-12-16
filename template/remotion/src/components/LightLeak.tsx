import {client} from '../config/client';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Light leak used to enter/leave white cards. Measured on ref2 254.43-254.6 s: a strong warm leak (orange left,
// magenta right) washes the frame for ~4 frames, then 1 white frame, residue fades ~8 frames. `at` = white flash.
export const LightLeak: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < -5 || t > 12) return null;
  const leak = t <= 0 ? interpolate(t, [-5, -2], [0, 1], C) : interpolate(t, [1, 10], [0.6, 0], C);
  const white = interpolate(t, [-1, 0, 1, 4], [0, 0.8, 0.85, 0], C);
  const sweep = interpolate(t, [-5, 10], [-20, 40], C);
  const bg = `radial-gradient(70% 110% at ${8 + sweep}% 60%, rgba(255,140,50,1), rgba(255,140,50,0) 75%),` +
    `radial-gradient(65% 100% at ${96 - sweep / 2}% 45%, rgba(215,60,175,1), rgba(215,60,175,0) 75%),` +
    `linear-gradient(90deg, rgba(255,200,130,0.6), rgba(255,170,210,0.5))`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{opacity: leak, mixBlendMode: 'screen', background: bg}} />
      <AbsoluteFill style={{opacity: leak * 0.35, background: bg}} />
      <AbsoluteFill style={{background: client.colors.white, opacity: white}} />
    </AbsoluteFill>
  );
};
