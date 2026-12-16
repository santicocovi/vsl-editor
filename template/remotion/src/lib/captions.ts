import {Word, display} from './words';
import {FPS} from './graphics';
export type Block = {text: string; from: number; to: number; y?: number};
const CAP_LAG = 0.04;
// 1-3 words per block (<= 22 chars), break on punctuation, min 0.5 s on screen, one line.
export const buildCaptions = (words: Word[], hidden: Set<number>, endFrame: number): Block[] => {
  const groups: Word[][] = [];
  let cur: Word[] = [];
  const flush = () => {if (cur.length) groups.push(cur); cur = [];};
  words.forEach((w, i) => {
    if (hidden.has(i)) {flush(); return;}
    // transcription artefact: same word twice with no gap and a ~0.08 s second copy ('are are', 'within Within')
    const pw = words[i - 1];
    if (pw && pw.norm === w.norm && w.s - pw.e < 0.05 && w.e - w.s < 0.12) return;
    const txt = display([...cur, w].map((x) => x.text).join(' '));
    if (cur.length && (cur.length >= 3 || txt.length > 22 || w.s - cur[cur.length - 1].e > 0.35)) flush();
    cur.push(w);
    if (/[.,?!]$/.test(w.text)) flush();
  });
  flush();
  // enforce min duration 0.5 s by merging very short blocks forward
  const merged: Word[][] = [];
  for (const g of groups) {
    const last = merged[merged.length - 1];
    const dur = (gg: Word[]) => gg[gg.length - 1].e - gg[0].s;
    if (last && dur(last) < 0.45 && !/[.,?!]$/.test(last[last.length - 1].text) && display([...last, ...g].map((x) => x.text).join(' ')).length <= 26 && g[0].s - last[last.length - 1].e < 0.3 && last[0].i + last.length === g[0].i) {
      merged[merged.length - 1] = [...last, ...g];
    } else merged.push(g);
  }
  const blocks: Block[] = merged.map((g) => ({
    text: display(g.map((x) => x.text).join(' ')),
    from: Math.round((g[0].s + CAP_LAG) * FPS),
    to: Math.round((g[g.length - 1].e + 0.25) * FPS),
  }));
  for (let k = 0; k < blocks.length; k++) {
    const nxt = blocks[k + 1];
    if (nxt && blocks[k].to > nxt.from) blocks[k].to = nxt.from;
    if (nxt && nxt.from - blocks[k].to < 8) blocks[k].to = nxt.from; // no flicker between blocks
    blocks[k].to = Math.max(blocks[k].to, blocks[k].from + 15);       // >= 0.5 s
    if (nxt && blocks[k].to > nxt.from) nxt.from = blocks[k].to;
    blocks[k].to = Math.min(blocks[k].to, endFrame);
  }
  return blocks.filter((b) => b.to > b.from && b.text.length > 0);
};
