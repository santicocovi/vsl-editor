import {AbsoluteFill} from 'remotion';
import {ANTON, POPPINS} from './fonts';
const rows: [string, React.CSSProperties][] = [
  ['PROTEIN TARGETING', {fontFamily: ANTON, fontSize: 84}],
  ['THREE SPECIFIC THINGS', {fontFamily: ANTON, fontSize: 162}],
  ['GLP-1', {fontFamily: ANTON, fontSize: 226}],
  ["WHEN YOU'RE ON", {fontFamily: POPPINS, fontWeight: 800, fontSize: 48}],
  ["IF YOU'RE ON A", {fontFamily: POPPINS, fontWeight: 400, fontSize: 69}],
  ['THERE ARE', {fontFamily: POPPINS, fontWeight: 500, fontStyle: 'italic', fontSize: 68}],
];
export const Calib: React.FC = () => (
  <AbsoluteFill style={{background: '#000', color: '#fff'}}>
    {rows.map(([t, s], i) => (
      <div key={i} style={{position: 'absolute', left: 20, top: 10 + i * 175, lineHeight: 1, whiteSpace: 'nowrap', ...s}}>{t}</div>
    ))}
  </AbsoluteFill>
);
