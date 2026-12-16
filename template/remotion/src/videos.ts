import type {SectionSpec} from './lib/resolve';
import {partA, partB} from './specs';
import {full} from './specs_full';
// Specs per video of this project (several videos from one raw: add one entry + one <Composition> with FullVideo each).
// debug_report: VIDEO=<key> node .../debug_report.js
export const videos: Record<string, SectionSpec> = {sampleA: partA, sampleB: partB, full};
