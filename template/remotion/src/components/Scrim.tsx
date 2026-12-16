import {INK_RGB} from '../config/client';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Darkens (no blur: never touch the face) the half of the frame where a lateral graphic sits, so text reads over the mic/background.
export const Scrim: React.FC<{side: 'left' | 'right' | 'bottom'; from: number; to: number}> = ({side, from, to}) => {
  const f = useCurrentFrame();
  if (f < from - 2 || f >= to) return null;
  const o = Math.min(interpolate(f, [from - 2, from + 8], [0, 1], C), interpolate(f, [to - 10, to], [1, 0], C));
  const dir = side === 'left' ? '90deg' : side === 'right' ? '270deg' : '0deg';
  return (
    <AbsoluteFill style={{opacity: o, pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `linear-gradient(${dir}, rgba(${INK_RGB},0.66) 0%, rgba(${INK_RGB},0.5) 24%, rgba(${INK_RGB},0) 44%)`}} />
    </AbsoluteFill>
  );
};
