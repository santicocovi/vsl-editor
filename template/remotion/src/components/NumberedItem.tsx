import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {ANTON} from '../fonts';
import {RLine} from '../lib/graphics';
import {AnimatedWord, fitSize, STYLE} from './KineticTitle';
import {client} from '../config/client';
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const outCubic = Easing.out(Easing.cubic);
// Numbered list item measured on the base reference: gold Anton numeral (cap ~208px, fades to transparent at
// the bottom) revealed bottom->top over 20 frames (ease-out); title words (white Anton, cap ~73px) rise 34px
// with blur, synced to speech; whole item fades/blurs out in 8 frames.
export const NumberedItem: React.FC<{number: string; numberFrame: number; lines: RLine[]; from: number; to: number; side: 'left' | 'right'; x?: number; y?: number}> = ({number, numberFrame, lines, from, to, side, x, y}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const rev = interpolate(f - numberFrame, [0, 22], [0, 1], {...C, easing: outCubic});
  const exitO = interpolate(f, [to - 8, to], [1, 0], C);
  const exitB = interpolate(f, [to - 8, to], [0, 8], C);
  const left = x ?? (side === 'left' ? 20 : 1260);
  return (
    <div style={{position: 'absolute', left, top: y ?? 215, width: 640, opacity: exitO, filter: exitB > 0.05 ? `blur(${exitB}px)` : undefined,
      display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{fontFamily: ANTON, fontSize: 239, lineHeight: 0.92, color: 'transparent',
        backgroundImage: `linear-gradient(180deg, #F3C437 0%, ${client.colors.gold} 55%, #AB8446 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text',
        clipPath: `inset(${(1 - rev) * 100}% 0 0 0)`, transform: `translateY(${(1 - rev) * 24}px)`}}>{number}</div>
      {lines.map((l, i) => {
        const size = fitSize(l, STYLE.title.fontSize, ANTON, '400', 540);
        return (
          <div key={i} style={{display: 'flex', gap: size * 0.22, marginTop: i === 0 ? 55 : -4, whiteSpace: 'nowrap'}}>
            {l.words.map((w, k) => <AnimatedWord key={k} text={w.text} frame={w.frame} style="title" color={l.color ?? client.colors.white} size={size} f={f} />)}
          </div>
        );
      })}
    </div>
  );
};
