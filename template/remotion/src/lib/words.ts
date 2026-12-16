import {client} from '../config/client';
export type RawWord = {w: string; s: number; e: number};
export type Word = {text: string; norm: string; s: number; e: number; i: number};

// Join whisper sub-tokens ("post" "-menopausal", "7" ",000", "$2" ".99.") into display words.
export const buildWords = (raw: RawWord[], t0: number, t1: number): Word[] => {
  const out: Word[] = [];
  for (const r of raw) {
    if (r.s < t0 - 0.05 || r.s >= t1) continue;
    const tok = r.w.trim();
    if (tok === '-' ) continue;
    const glue = /^[-,.]\S/.test(tok) && out.length > 0;
    if (glue) {
      const p = out[out.length - 1];
      p.text = p.text + tok; // 'seven' + '-day' -> 'seven-day' (display shows SEVEN DAY)
      p.e = r.e - t0;
    } else {
      out.push({text: tok, norm: '', s: Math.max(0, r.s - t0), e: r.e - t0, i: out.length});
    }
  }
  for (const w of out) {
    // correct the bare word and keep its possessive / trailing punctuation ("Bridget's," -> "Brigitte's,")
    const m = w.text.match(/^(.*?)((?:['’]s)?[.,?!]*)$/i)!;
    const fix = client.corrections[w.text.toLowerCase()] ?? client.corrections[m[1].toLowerCase()];
    if (fix) w.text = client.corrections[w.text.toLowerCase()] ? fix : fix + m[2];
    w.norm = normalize(w.text);
  }
  return out;
};
export const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9$']/g, '').replace(/'/g, '');
// On-screen text: uppercase, no trailing punctuation, no "!" or dashes.
export const display = (s: string) =>
  s.toUpperCase().replace(/[!]/g, '').replace(/[-–—]/g, ' ').replace(/[.,;:?]+(?=\s|$)/g, '').replace(/\s+/g, ' ').trim();

// Find the word index where a phrase (spoken words) starts, searching from `from`.
export const findPhrase = (words: Word[], phrase: string, from = 0): number => {
  const toks = phrase.split(/\s+/).map(normalize).filter(Boolean);
  for (let i = from; i < words.length; i++) {
    let ok = true;
    for (let k = 0; k < toks.length; k++) {
      if (!words[i + k] || words[i + k].norm !== toks[k]) {ok = false; break;}
    }
    if (ok) return i;
  }
  throw new Error(`Anchor phrase not found: "${phrase}"`);
};
