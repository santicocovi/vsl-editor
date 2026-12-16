import {AbsoluteFill, Audio, interpolate, staticFile} from 'remotion';
import {Section} from './Section';
import {full} from './specs_full';
import {client} from './config/client';
export const FULL_FRAMES = full.frames;
export const Full: React.FC = () => (
  <AbsoluteFill style={{background: client.colors.ink}}>
    <Section spec={full} music={false} />
    <Audio src={staticFile(client.music.file)} loop volume={(f) => Math.pow(10, client.music.gainDb / 20) *
      interpolate(f, [0, 20, FULL_FRAMES - 45, FULL_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
  </AbsoluteFill>
);
