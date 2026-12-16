import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import {ANTON, POPPINS, PLAYFAIR} from '../fonts';
import {RLine} from '../lib/graphics';
import {INK_RGB, client} from '../config/client';

const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const outCubic = Easing.out(Easing.cubic);
export const STYLE = {
  small: {fontFamily: POPPINS, fontWeight: 400, fontSize: 60, lineHeight: 1.0},
  italic: {fontFamily: POPPINS, fontWeight: 500, fontStyle: 'italic', fontSize: 60, lineHeight: 1.0, letterSpacing: '-0.02em'},
  key: {fontFamily: ANTON, fontWeight: 400, fontSize: 226, lineHeight: 0.92},
  title: {fontFamily: ANTON, fontWeight: 400, fontSize: 84, lineHeight: 1.0},
  serif: {fontFamily: PLAYFAIR, fontWeight: 800, fontStyle: 'italic', fontSize: 70, lineHeight: 1.0},
} as const;
const SHADOW = `0 4px 18px rgba(${INK_RGB},0.55), 0 2px 4px rgba(${INK_RGB},0.35)`;

// fit a line to maxWidth by shrinking its font size
export const fitSize = (l: RLine, base: number, family: string, weight: string, maxW: number) => {
  const txt = l.words.map((w) => w.text).join(' ');
  const w = measureText({text: txt, fontFamily: family, fontSize: base, fontWeight: weight}).width;
  return w > maxW ? Math.floor((base * maxW) / w) : base;
};

export const AnimatedWord: React.FC<{text: string; frame: number; style: RLine['style']; color: string; size: number; f: number; strikeAt?: number; countUp?: boolean}> = ({text, frame, style, color, size, f, strikeAt, countUp}) => {
  const t = f - frame;
  let o = 1, blur = 0, tx = 0, ty = 0, clip = 'none';
  if (style === 'key') {
    // measured (ref2 0.8-1.1 s): keyword becomes visible already ~opaque & blurred, drops ~28px over ~9 frames (ease-out), sharp by ~10
    o = interpolate(t, [0, 2], [0, 1], C);
    blur = interpolate(t, [0, 10], [14, 0], {...C, easing: outCubic});
    ty = interpolate(t, [0, 9], [-30, 0], {...C, easing: Easing.out(Easing.quad)});
  } else if (style === 'title') {
    // measured (ref2 286.7 s): title word rises ~33px over ~18 frames, opaque within 3 frames
    o = interpolate(t, [0, 3], [0, 1], C);
    blur = interpolate(t, [0, 8], [10, 0], {...C, easing: outCubic});
    ty = interpolate(t, [0, 16], [34, 0], {...C, easing: outCubic});
  } else if (style === 'serif') {
    o = interpolate(t, [0, 3], [0, 1], C);
    clip = `inset(0 ${interpolate(t, [0, 9], [100, 0], {...C, easing: outCubic})}% 0 0)`;
  } else {
    // small words pop in with a short blur (4-5 frames)
    o = interpolate(t, [0, 4], [0, 1], C);
    blur = interpolate(t, [0, 5], [8, 0], C);
    tx = interpolate(t, [0, 5], [-10, 0], {...C, easing: outCubic});
  }
  let shown = text;
  if (countUp && /[0-9]/.test(text)) {   // only the word that carries the number ("20" in "20 pounds")
    const target = parseInt(text.replace(/[^0-9]/g, ''), 10);
    const v = Math.round(interpolate(t, [-4, 16], [0, target], {...C, easing: outCubic}));
    shown = text.replace(/[0-9][0-9,]*/, v.toLocaleString('en-US'));
  }
  const strikeP = strikeAt !== undefined ? interpolate(f - strikeAt, [0, 8], [0, 1], {...C, easing: outCubic}) : 0;
  return (
    <span style={{display: 'inline-block', position: 'relative', opacity: o, filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      transform: `translate(${tx}px, ${ty}px)`, clipPath: clip, color, ...STYLE[style], fontSize: size, textShadow: SHADOW, whiteSpace: 'pre'}}>
      {shown}
      {strikeAt !== undefined && (
        <span style={{position: 'absolute', left: -8, top: '52%', height: Math.max(8, size * 0.07), width: `calc(${strikeP * 100}% + ${16 * strikeP}px)`,
          background: client.colors.red, borderRadius: 6, transform: 'rotate(-6deg)', boxShadow: `0 2px 8px rgba(${INK_RGB},0.4)`}} />
      )}
    </span>
  );
};

export const KineticTitle: React.FC<{lines: RLine[]; from: number; to: number; side: 'left' | 'right'; x?: number; y?: number; maxWidth?: number}> = ({lines, from, to, side, x, y, maxWidth}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  // whole group: slow drift (scale 1 -> 1.025) while held; exit = fade + blur over 9 frames, no movement
  const drift = interpolate(f, [from, to], [1, 1.025], C);
  const exitO = interpolate(f, [to - 8, to], [1, 0], {...C, easing: Easing.in(Easing.quad)});
  const exitB = interpolate(f, [to - 8, to], [0, 6], C);
  // measured on the base ref: groups are centre-aligned in a column centred at x~390 (left) / x~1480 (right)
  // safe zones keep >= 70px from the head at the max zoom (head spans ~x690-1230 on screen)
  const cx = x ?? (side === 'left' ? 340 : 1580);
  const maxW = maxWidth ?? (side === 'left' ? 560 : 540);
  return (
    <div style={{position: 'absolute', left: cx - 500, width: 1000, top: y ?? 330, transformOrigin: 'center center', transform: `scale(${drift})`,
      opacity: exitO, filter: exitB > 0.05 ? `blur(${exitB}px)` : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {lines.map((l, i) => {
        const st = STYLE[l.style];
        const size = fitSize(l, st.fontSize, st.fontFamily, String(st.fontWeight), l.maxWidth ?? maxW);
        const color = l.color ?? client.colors.white;
        const mt = l.style === 'key' ? size * 0.05 : l.style === 'serif' ? -size * 0.28 : 4;
        return (
          <div key={i} style={{display: 'flex', gap: size * 0.22, marginTop: mt, whiteSpace: 'nowrap'}}>
            {l.words.map((w, k) => (
              <AnimatedWord key={k} text={w.text} frame={w.frame} style={l.style} color={color} size={size} f={f}
                countUp={l.countUp} strikeAt={l.strike ? Math.max(...l.words.map((q) => q.frame)) + 10 : undefined} />
            ))}
          </div>
        );
      })}
    </div>
  );
};
