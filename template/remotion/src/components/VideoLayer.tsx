import {AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {client} from '../config/client';
// Zoom plan = list of keys [seconds, scale, tx(px)]. Two keys at the same second = hard step (cut / punch).
// Between keys: sine ease in-out (slow pushes) — measured on the base ref: pushes 1.00->1.10-1.15 over 5-10 s,
// emphasis punch ~1.05 for 0.7-1 s, subject shifted 3-5% away from the side title.
import type {ZoomKey} from '../lib/resolve';
export type {ZoomKey};
export const zoomAt = (keys: ZoomKey[], t: number): {s: number; tx: number} => {
  if (t <= keys[0][0]) return {s: keys[0][1], tx: keys[0][2]};
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, s0, x0] = keys[i];
    const [t1, s1, x1] = keys[i + 1];
    if (t >= t0 && t < t1) {
      const p = interpolate(t, [t0, t1], [0, 1], {easing: Easing.inOut(Easing.sin), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      return {s: s0 + (s1 - s0) * p, tx: x0 + (x1 - x0) * p};
    }
  }
  const k = keys[keys.length - 1];
  return {s: k[1], tx: k[2]};
};
export const VideoLayer: React.FC<{src: string; keys: ZoomKey[]; muted?: boolean}> = ({src, keys, muted}) => {
  const f = useCurrentFrame();
  const {s, tx} = zoomAt(keys, f / 30);
  const {x: ox, y: oy} = client.faceCenter;
  // bring the face as close to frame centre as the zoom allows, never revealing an edge
  const x = Math.max(-(1920 - ox) * (s - 1), Math.min(ox * (s - 1), 960 - ox + tx));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: client.colors.ink}}>
      <AbsoluteFill style={{transformOrigin: `${ox}px ${oy}px`, transform: `translateX(${x}px) scale(${s})`}}>
        <OffthreadVideo src={staticFile(src)} muted={muted} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
