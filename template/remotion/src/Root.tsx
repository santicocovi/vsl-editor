import {Composition} from 'remotion';
import {Calib} from './Calib';
import {Sample, SAMPLE_FRAMES} from './Sample';
import {RecipeA, RecipeB, RecipeC} from './RecipeTests';
import {Full, FULL_FRAMES} from './Full';
export const Root: React.FC = () => (
  <>
    <Composition id="Calib" component={Calib} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Sample" component={Sample} durationInFrames={SAMPLE_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="Full" component={Full} durationInFrames={FULL_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="RecipeA" component={RecipeA} durationInFrames={123} fps={30} width={1920} height={1080} />
    <Composition id="RecipeB" component={RecipeB} durationInFrames={132} fps={30} width={1920} height={1080} />
    <Composition id="RecipeC" component={RecipeC} durationInFrames={60} fps={30} width={1920} height={1080} />
  </>
);
