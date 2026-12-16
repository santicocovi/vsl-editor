import {interpolate, useCurrentFrame} from 'remotion';
import {INK_RGB, client} from '../config/client';
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// Yellow down chevrons under a CTA (ref2 'START TODAY' + yellow arrows): staggered entry, gentle 1 s bounce loop.
export const CtaArrows: React.FC<{from: number; to: number; y?: number}> = ({from, to, y = 905}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const exit = interpolate(f, [to - 8, to], [1, 0], C);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 70, opacity: exit}}>
      {[0, 1, 2].map((k) => {
        const t = f - from - 6 - k * 3;
        const o = interpolate(t, [0, 5], [0, 1], C);
        const bounce = Math.sin(((f - from) / 30) * Math.PI * 2 - k * 0.6) * 10;
        return (
          <svg key={k} width={90} height={70} viewBox="0 0 90 70" style={{opacity: o, transform: `translateY(${interpolate(t, [0, 8], [-30, 0], C) + bounce}px)`,
            filter: `drop-shadow(0 4px 8px rgba(${INK_RGB},0.5))`}}>
            <path d="M8 10 L45 52 L82 10" stroke={client.colors.key} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        );
      })}
    </div>
  );
};
