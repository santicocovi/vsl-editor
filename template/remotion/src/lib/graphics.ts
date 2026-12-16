import {Word, findPhrase, normalize, display} from './words';
export const FPS = 30;
export const LAG = 0.1;
export const MIN_READ = 45; // frames a graphic stays fully visible after its last word // text lands ~0.1 s after the real word onset (measured on the reference: 0.1-0.25 s)

export type LineStyle = 'small' | 'key' | 'serif' | 'italic' | 'title';
export type LineSpec = {text: string; style: LineStyle; color?: string; maxWidth?: number; countUp?: boolean; strike?: boolean; size?: number};
export type GraphicSpec = {
  type: 'kinetic' | 'card' | 'numbered' | 'list' | 'cta';
  anchor: string;             // spoken phrase that triggers the graphic
  until: string;              // spoken phrase whose last word ends the graphic
  hold?: number;              // seconds after `until` before the exit starts
  side?: 'left' | 'right';
  x?: number; y?: number;     // optional placement override
  number?: string;            // numbered item
  lines: LineSpec[];
  underline?: boolean;        // card: red brush underline under title
  hideCaption?: boolean;      // the graphic shows the same words -> hide those captions
  reveal?: 'synced' | 'all';  // 'all': whole text lands right after the anchor (3 f stagger) so it can be read while she keeps talking
  photo?: string;             // card: before/after photo pair from client.config.json assets.photos[photo]; missing -> visible placeholder
};
const NUM: Record<string, string> = {'1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven'};
export type RWord = {text: string; frame: number};
export type RLine = LineSpec & {words: RWord[]};
export type Resolved = GraphicSpec & {from: number; to: number; rlines: RLine[]; numberFrame: number; covered: [number, number]; shown: number[]};

// Resolve a graphic against the words of this cut. Every on-screen word is synced to the spoken
// word it represents, so graphics stay attached to the phrase even if the edit changes.
export const resolveGraphic = (g: GraphicSpec, words: Word[], searchFrom = 0): Resolved => {
  const a = findPhrase(words, g.anchor, searchFrom);
  const u = findPhrase(words, g.until, a);
  const uEnd = u + g.until.split(/\s+/).filter(Boolean).length - 1;
  let ptr = a;
  let lastFrame = -1;
  const shown: number[] = [];   // indices of the spoken words this graphic actually displays
  const f = (t: number) => Math.round((t + LAG) * FPS);
  const rlines: RLine[] = g.lines.map((l) => ({
    ...l,
    words: display(l.text).split(' ').map((tw) => {
      const n = NUM[normalize(tw)] ?? normalize(tw);
      let hit = -1;
      for (let k = ptr; k <= Math.min(words.length - 1, ptr + 22); k++) {
        if (words[k].norm === n || words[k].norm === normalize(tw) || (n.length > 3 && words[k].norm.startsWith(n)) || (words[k].norm.length > 3 && n.startsWith(words[k].norm))) {hit = k; break;}
      }
      if (hit >= 0) {shown.push(hit); ptr = hit + 1; lastFrame = f(words[hit].s); return {text: tw, frame: lastFrame};}
      // part of a compound word already matched (e.g. POST / MENOPAUSAL): follow the previous word by 5 frames
      lastFrame = lastFrame >= 0 ? lastFrame + 5 : f(words[Math.min(ptr, words.length - 1)].s);
      return {text: tw, frame: lastFrame};
    }),
  }));
  if (g.reveal === 'all') {
    let k = 0; const a0 = f(words[a].s);
    rlines.forEach((l, li) => {if (li === 0 && g.type !== 'numbered') return; l.words.forEach((w) => {w.frame = Math.max(w.frame > a0 + 40 ? a0 + 10 + k * 3 : w.frame, 0); k++;});});
  }
  const first = Math.min(...rlines.flatMap((l) => l.words.map((w) => w.frame)));
  const from = Math.min(first, f(words[a].s)) - (g.type === 'card' ? 6 : 6);
  const lastWord = Math.max(...rlines.flatMap((l) => l.words.map((w) => w.frame)));
  // readable without rushing: >= 1.5 s fully visible after the last word lands (+8 f exit) and >= 2.5 s in total (client feedback v3/v5)
  const to = Math.max(Math.round((words[uEnd].e + (g.hold ?? 0.35)) * FPS), lastWord + MIN_READ + 8, from + 75);
  const numberFrame = f(words[a].s);
  return {...g, from, to, rlines, numberFrame, covered: [a, uEnd], shown};
};
