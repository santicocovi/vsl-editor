import {AbsoluteFill, Audio, Series, interpolate, staticFile} from 'remotion';
import {Section} from './Section';
import {partA, partB} from './specs';
import {client} from './config/client';

export const SAMPLE_FRAMES = partA.frames + partB.frames;
export const Sample: React.FC = () => (
  <AbsoluteFill style={{background: client.colors.ink}}>
    <Series>
      <Series.Sequence durationInFrames={partA.frames}><Section spec={partA} music={false} /></Series.Sequence>
      <Series.Sequence durationInFrames={partB.frames}><Section spec={partB} music={false} /></Series.Sequence>
    </Series>
    <Audio src={staticFile(client.music.file)} loop volume={(f) => Math.pow(10, client.music.gainDb / 20) *
      interpolate(f, [0, 20, SAMPLE_FRAMES - 20, SAMPLE_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
  </AbsoluteFill>
);
