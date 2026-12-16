import {AbsoluteFill, Audio, interpolate, staticFile} from 'remotion';
import {Section, SectionSpec} from './Section';
import {full} from './specs_full';
import {client} from './config/client';
export const FULL_FRAMES = full.frames;
// One finished video = Section + music bed. Several videos in one project: register one Composition per spec.
export const FullVideo: React.FC<{spec: SectionSpec}> = ({spec}) => (
  <AbsoluteFill style={{background: client.colors.ink}}>
    <Section spec={spec} music={false} />
    <Audio src={staticFile(client.music.file)} loop volume={(f) => Math.pow(10, client.music.gainDb / 20) *
      interpolate(f, [0, 20, spec.frames - 45, spec.frames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
  </AbsoluteFill>
);
export const Full: React.FC = () => <FullVideo spec={full} />;
