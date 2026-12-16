import {client} from '../config/client';
import rawWords from '../data/words_out.json';
import {buildWords, RawWord, Word, findPhrase} from './words';
import {GraphicSpec, MIN_READ, Resolved, resolveGraphic} from './graphics';
import {buildCaptions} from './captions';
export type ZoomKey = [number, number, number];
// frames = section length; videoFrames = length of the cut proxy (a tail after it is covered by a card)
export type Punch = {anchor: string; dur?: number};
export type SectionSpec = {src: string; t0: number; t1: number; frames: number; videoFrames?: number; zoom?: ZoomKey[];
  cuts?: number[]; punches?: Punch[]; hookPush?: boolean; graphics: GraphicSpec[];
  words?: {w: string; s: number; e: number}[]};   // per-video words (several videos in one project); default data/words_out.json

// Automatic zoom plan (client rules): face recentred with a base x1.16; framing alternates 1.16 <-> 1.21 EXACTLY on
// each EDL cut frame (hides the jump cut, never a double jump); emphasis punches +0.04 anchored to a phrase,
// eased in 6 f / out 8 f; optional hook push 1.16 -> 1.21 over the first 6 s. Nothing else moves.
const BASE = client.framing.baseZoom, ALT = client.framing.altZoom, PUNCH = 0.04;
export const buildZoom = (spec: SectionSpec, words: Word[]): ZoomKey[] => {
  // cuts closer than 1 s to the previous framing change keep the framing (two changes in <1 s read as jitter)
  const cuts: number[] = [];
  for (const c of (spec.cuts ?? []).filter((c) => c > 0 && c < spec.frames).sort((a, b) => a - b)) {
    if (!cuts.length || c - cuts[cuts.length - 1] >= 30) cuts.push(c);
  }
  const levelAt = (t: number) => {let n = cuts.filter((c) => c / 30 <= t).length; if (spec.hookPush) n += 1; return n % 2 ? ALT : BASE;};
  const keys: ZoomKey[] = [];
  if (spec.hookPush) keys.push([0, BASE, 0], [6.0, ALT, 0]); else keys.push([0, BASE, 0]);
  const events: {t: number; k: ZoomKey[]}[] = [];
  for (const c of cuts) {const t = c / 30; if (spec.hookPush && t < 6) continue; events.push({t, k: [[t, levelAt(t - 0.001), 0], [t, levelAt(t), 0]]});}
  let pf = 0;
  for (const p of spec.punches ?? []) {
    const i = findPhrase(words, p.anchor, pf); pf = i;
    const t = words[i].s + 0.05, d = p.dur ?? 0.9, lv = levelAt(t);
    // skip a punch that would straddle a cut
    if (cuts.some((c) => c / 30 > t - 0.1 && c / 30 < t + d + 0.4)) continue;
    events.push({t, k: [[t, lv, 0], [t + 0.2, lv + PUNCH, 0], [t + 0.2 + d, lv + PUNCH, 0], [t + 0.47 + d, lv, 0]]});
  }
  events.sort((a, b) => a.t - b.t).forEach((e) => keys.push(...e.k));
  return keys;
};
const raw = (rawWords as {w: string; s: number; e: number}[]).map((r) => ({w: r.w, s: r.s, e: r.e})) as RawWord[];

export const resolveSection = (spec: SectionSpec) => {
  const words = buildWords(spec.words ? (spec.words.map((r) => ({w: r.w, s: r.s, e: r.e})) as RawWord[]) : raw, spec.t0, spec.t1);
  let ptr = 0;
  const gs: Resolved[] = spec.graphics.map((g) => {const r = resolveGraphic(g, words, ptr); ptr = r.covered[0]; return r;});
  // a longer hold never overlaps the next graphic that uses the same space (same side, or any card/numbered)
  gs.forEach((g, i) => {
    const sideOf = (x: Resolved) => x.type === 'numbered' ? (x.side ?? 'right') : (x.side ?? 'left');
    const nxt = gs.slice(i + 1).find((n) => n.type === 'card' || g.type === 'card' || n.type === 'cta' || g.type === 'cta' || sideOf(n) === sideOf(g));
    if (nxt) {
      // if the next graphic would cut this one's reading time by <= 10 frames (0.33 s), it waits those frames instead
      const need = Math.max(...g.rlines.flatMap((l) => l.words.map((w) => w.frame))) + MIN_READ + 8;
      if (nxt.from < need && need - nxt.from <= 10) {
        nxt.from = need;
        nxt.rlines.forEach((l) => l.words.forEach((w) => {w.frame = Math.max(w.frame, need + 2);}));
      }
      g.to = Math.min(g.to, nxt.from);
    }
    g.to = Math.min(g.to, spec.frames);
    if (!nxt && g.to >= spec.frames - 45) g.to = spec.frames; // last graphic holds to the very last frame
  });
  const hidden = new Set<number>();
  // a caption is hidden ONLY for words the graphic itself shows; every other spoken word keeps its caption (client feedback v1 full)
  gs.filter((g) => g.hideCaption).forEach((g) => g.shown.forEach((i) => hidden.add(i)));
  // over a white card or a CTA the caption moves to the bottom band (cards and CTA own the centre / lower-centre)
  const lows = gs.filter((g) => g.type === 'card' || g.type === 'cta').map((g) => ({a: g.from - 6, z: g.to, y: g.type === 'cta' ? 1030 : 975}));
  const blocks = buildCaptions(words, hidden, spec.frames).map((b) => {
    const w = lows.find((l) => b.from < l.z && b.to > l.a);
    return w ? {...b, y: w.y} : b;
  });
  const zoom = spec.zoom ?? buildZoom(spec, words);
  return {words, gs, blocks, zoom};
};

