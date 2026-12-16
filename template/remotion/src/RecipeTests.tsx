import {AbsoluteFill, Img, staticFile} from 'remotion';
import {KineticTitle} from './components/KineticTitle';
import {WhiteCard} from './components/WhiteCard';
import {NumberedItem} from './components/NumberedItem';
import {LightLeak} from './components/LightLeak';
import {RLine} from './lib/graphics';
import {client} from './config/client';
// Recipe reconstructions with TEST text, timed frame-by-frame against the base reference (ref2).
// Background = a clean plate of the reference shot, only for the side-by-side comparison.
const L = (text: string, style: RLine['style'], frames: number[], color?: string): RLine =>
  ({text, style, color, words: text.split(' ').map((w, i) => ({text: w, frame: frames[i]}))});

// A (ref2 0.0-4.1 s): small words pop f8/f12..., keyword lands ~f34, exit f103-111
export const RecipeA: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile('refplate/A.png')} />
    <KineticTitle side="left" from={0} to={111} y={330}
      lines={[L("WHEN YOU'RE IN", 'small', [8, 12, 15]), L('META', 'key', [24], client.colors.key)]} />
  </AbsoluteFill>
);
// B (ref2 254.3-258.7 s): light leak -> white frame f8, italic line f14/f33, title words f39/45/51, underline after
export const RecipeB: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile('refplate/B.png')} />
    <WhiteCard from={8} to={132} underline lines={[L('HERE ARE', 'italic', [14, 33]), L('FOUR SIMPLE STEPS', 'title', [39, 45, 51])]} />
    <LightLeak at={8} />
  </AbsoluteFill>
);
// C (ref2 285.4-287.4 s): numeral reveal f11-f32 bottom->top, title words appear f38 / f48 rising 33px
export const RecipeC: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile('refplate/C.png')} />
    <NumberedItem side="left" number="2" numberFrame={11} from={0} to={200} lines={[L('MUSCLE RETENTION', 'title', [38, 48])]} />
  </AbsoluteFill>
);
