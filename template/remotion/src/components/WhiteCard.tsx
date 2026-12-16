import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ANTON, POPPINS} from '../fonts';
import {RLine} from '../lib/graphics';
import {fitSize} from './KineticTitle';
import {INK_RGB, LIGHT_RGB, client} from '../config/client';
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const outCubic = Easing.out(Easing.cubic);
// Paper card measured on the base reference: gradient #ECECEC (top-left) -> #E1DFDB -> #CEC8C3 (bottom-right),
// small black italic line (Poppins 500 italic, ~68px) over a big white Anton title (~162px, cap 141px) with a
// soft dark shadow, red brush underline drawn left->right. Words enter from the right blurred (8 frames).
export const WhiteCard: React.FC<{lines: RLine[]; from: number; to: number; underline?: boolean; photo?: string}> = ({lines, from, to, underline, photo}) => {
  const pics = photo ? (client.assets.photos as Record<string, {before: string | null; after: string | null; measurements?: string | null}>)[photo] : undefined;
  // a single wide image (e.g. a handwritten measurements card) when the client has no before/after photos
  const single = pics && !pics.before && !pics.after && pics.measurements ? pics.measurements : null;
  const f = useCurrentFrame();
  if (f <= from || f >= to) return null; // card shows 1 frame after the flash peak (ref2 254.57 s)
  const zoom = interpolate(f, [from, to], [1, 1.035], C);
  const titleLines = lines.filter((l) => l.style === 'title' || l.style === 'key');
  const firstTitleFrame = Math.min(...titleLines.flatMap((l) => l.words.map((w) => w.frame)));
  // ref2 254-256 s: underline starts drawing while the title words are still entering
  const ul = interpolate(f - (firstTitleFrame + 6), [0, 12], [0, 1], {...C, easing: outCubic});
  let titleIdx = 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(150deg, ${client.colors.cardFrom} 0%, ${client.colors.cardMid} 50%, ${client.colors.cardTo} 100%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(70% 60% at 30% 25%, rgba(${LIGHT_RGB},0.55), rgba(${LIGHT_RGB},0) 70%)`}} />
      <AbsoluteFill style={{transform: `scale(${zoom})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: photo ? 40 : 150}}>
        {single && (
          <Img src={staticFile(single)} style={{width: 980, height: 'auto', borderRadius: 18, marginBottom: 40, boxShadow: `0 10px 30px rgba(${INK_RGB},0.25)`,
            opacity: interpolate(f - from, [2, 10], [0, 1], C)}} />
        )}
        {photo && !single && (
          // MISSING CLIENT ASSET: visible placeholder, replace with the real photo (never generated)
          <div style={{display: 'flex', gap: 40, marginBottom: 36, opacity: interpolate(f - from, [2, 10], [0, 1], C)}}>
            {[0, 1].map((k) => (
              (k === 0 ? pics?.before : pics?.after) ? (
                <Img key={k} src={staticFile((k === 0 ? pics!.before : pics!.after)!)} style={{width: 360, height: 450, objectFit: 'cover', borderRadius: 18, boxShadow: `0 10px 30px rgba(${INK_RGB},0.25)`}} />
              ) : <div key={k} style={{width: 360, height: 450, border: '6px dashed #E80004', borderRadius: 18, background: `rgba(${LIGHT_RGB},0.55)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: POPPINS, fontWeight: 800, fontSize: 30, color: '#E80004', lineHeight: 1.2}}>
                PHOTO PLACEHOLDER {photo.toUpperCase()}<br />{k === 0 ? '(BEFORE)' : '(AFTER)'}
              </div>
            ))}
          </div>
        )}
        {lines.map((l, i) => {
          const isTitle = l.style === 'title' || l.style === 'key';
          const base = l.size ?? (isTitle ? (l.style === 'key' ? 200 : 162) : 68);
          const fam = isTitle ? ANTON : POPPINS;
          const size = fitSize(l, base, fam, isTitle ? '400' : '500', l.maxWidth ?? 1500);
          const ti = isTitle ? titleIdx++ : -1;
          return (
            <div key={i} style={{position: 'relative', display: 'flex', gap: size * (isTitle ? 0.2 : 0.25), marginTop: isTitle ? -size * 0.04 : 6, marginBottom: underline && ti === 0 ? size * 0.3 : 0, whiteSpace: 'nowrap'}}>
              {l.words.map((w, k) => {
                const t = f - w.frame;
                const o = interpolate(t, [-2, 4], [0, 1], C);
                const blur = interpolate(t, [-2, isTitle ? 8 : 10], [isTitle ? 16 : 12, 0], {...C, easing: outCubic});
                const tx = isTitle ? interpolate(t, [-2, 8], [60, 0], {...C, easing: outCubic}) : 0;
                return (
                  <span key={k} style={{display: 'inline-block', opacity: o, filter: blur > 0.05 ? `blur(${blur}px)` : undefined, transform: `translateX(${tx}px)`,
                    fontFamily: fam, fontWeight: isTitle ? 400 : 500, fontStyle: isTitle ? 'normal' : 'italic', fontSize: size, lineHeight: isTitle ? 1.0 : 1.05,
                    letterSpacing: isTitle ? '-0.01em' : '-0.02em', color: l.color ?? (isTitle ? client.colors.white : client.colors.ink),
                    textShadow: isTitle && !(l.color ?? '').startsWith('#1') ? `0 10px 26px rgba(${INK_RGB},0.42), 0 3px 6px rgba(${INK_RGB},0.25)` : isTitle ? `0 2px 6px rgba(${INK_RGB},0.12)` : 'none'}}>{w.text}</span>
                );
              })}
              {l.strike && (
                <div style={{position: 'absolute', left: -10, right: -10, top: '50%', height: Math.max(8, size * 0.09), background: client.colors.red, borderRadius: 6,
                  transformOrigin: 'left center', transform: `rotate(-3deg) scaleX(${interpolate(f - (Math.max(...l.words.map((w) => w.frame)) + 10), [0, 8], [0, 1], {...C, easing: outCubic})})`}} />
              )}
              {underline && ti === 0 && (
                <svg width="52%" height={size * 0.22} viewBox="0 0 700 40" preserveAspectRatio="none" style={{position: 'absolute', left: '22%', top: '98%', overflow: 'visible'}}>
                  <path d="M 0 36 Q 340 14 680 6" stroke={client.colors.red} strokeWidth={9} strokeLinecap="round" fill="none"
                    pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ul} style={{filter: `drop-shadow(0 2px 3px rgba(${INK_RGB},0.2))`}} />
                  <path d="M 0 36 Q 340 14 680 6" stroke={client.colors.red} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.0} />
                </svg>
              )}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
