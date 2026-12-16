// QC report: readable time per graphic + variety rule + overlaps. Run: tsc to commonjs, then node.
import {full} from './specs_full';
import {videos} from './videos';
import {resolveSection} from './lib/resolve';
import {MIN_READ} from './lib/graphics';
const pick = process.env.VIDEO ? videos[process.env.VIDEO] : full;
if (!pick) throw new Error('VIDEO must be one of: ' + Object.keys(videos).join(', '));
const {gs, zoom, blocks, words} = resolveSection(pick);
let prev = '';
const warn: string[] = [];
gs.forEach((g, i) => {
  const last = Math.max(...g.rlines.flatMap((l) => l.words.map((w) => w.frame)));
  const readable = (g.to - 8 - last) / 30;
  const kind = g.type === 'kinetic' ? `kinetic-${g.side}` : g.type;
  const txt = g.rlines.map((l) => l.words.map((w) => w.text).join(' ')).join(' / ');
  console.log(`${(g.from / 30).toFixed(2).padStart(7)}-${(g.to / 30).toFixed(2).padStart(7)}  read ${readable.toFixed(2)}s  ${g.type.padEnd(8)} ${txt}`);
  if (readable < MIN_READ / 30 - 0.01) warn.push(`SHORT ${(g.from / 30).toFixed(1)}s ${txt}`);
  if (g.type === prev && g.type !== 'numbered' && g.type !== 'kinetic') warn.push(`REPEAT ${g.type} at ${(g.from / 30).toFixed(1)}s`);
  const p = gs[i - 1];
  if (p && p.type === 'kinetic' && g.type === 'kinetic' && p.side === g.side && p.to > g.from) warn.push(`OVERLAP same side ${(g.from / 30).toFixed(1)}s`);
  // timing sanity: a word frame far from the graphic window = mismatched anchor
  g.rlines.forEach((l) => l.words.forEach((w) => {if (w.frame < g.from - 2 || w.frame > g.to) warn.push(`WORD OUTSIDE ${w.text} @${(w.frame / 30).toFixed(1)} in ${txt}`);}));
  prev = g.type;
});
console.log('graphics', gs.length, 'zoom keys', zoom.length, 'caption blocks', blocks.length);
console.log(warn.length ? warn.join('\n') : 'NO WARNINGS');
// caption rule check + dump
const bad = blocks.filter((b) => /[!\-–—]|\.$/.test(b.text) || b.to - b.from < 15 || b.text.length > 28);
console.log('caption rule violations:', bad.length ? bad.map((b) => `${(b.from / 30).toFixed(2)} "${b.text}" ${b.to - b.from}f`).join(' | ') : 'none');
require('fs').writeFileSync(process.env.DUMP ?? '/dev/null', blocks.map((b) => `${(b.from / 30).toFixed(2)}\t${b.text}`).join('\n') +
  '\n\n--- GRAPHICS ---\n' + gs.map((g) => `${(g.from / 30).toFixed(2)}\t${g.rlines.map((l) => l.words.map((w) => w.text).join(' ')).join(' / ')}`).join('\n'));
// every spoken word must be on screen: in a caption or in a graphic
const seen = new Set<number>(gs.flatMap((g) => g.shown));
const missing = words.filter((w, i) => !seen.has(i) && !blocks.some((b) => Math.round(w.s * 30) + 3 >= b.from - 2 && Math.round(w.s * 30) < b.to + 2));
console.log('spoken words not on screen:', missing.length, missing.slice(0, 60).map((w) => `${w.s.toFixed(1)}:${w.text}`).join(' '));
const shownNotOnScreen = gs.flatMap((g) => g.shown.filter((i) => Math.round(words[i].s * 30) > g.to).map((i) => words[i].text));
console.log('graphic words spoken after the graphic left:', shownNotOnScreen.join(' ') || 'none');

console.log('LOWBLOCKS', blocks.filter((b) => b.y).map((b) => `${Math.round((b.from + b.to) / 2)}:${b.y}:${b.text}`).join(' | '));

// graphic words not tied to the spoken word (fallback timing) -> wrong anchor / matching
gs.forEach((g) => {
  const total = g.rlines.reduce((n, l) => n + l.words.filter((w) => /[A-Z0-9]/.test(w.text)).length, 0);
  if (g.shown.length < total) console.log(`UNMATCHED ${(g.from / 30).toFixed(1)}s ${g.shown.length}/${total}: ${g.rlines.map((l) => l.words.map((w) => w.text).join(' ')).join(' / ')}  -> spoken: ${g.shown.map((i) => words[i].text).join(' ')}`);
});
