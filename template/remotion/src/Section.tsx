import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, interpolate, staticFile} from 'remotion';
import {Resolved} from './lib/graphics';
import {resolveSection, SectionSpec} from './lib/resolve';
export type {SectionSpec} from './lib/resolve';
import {VideoLayer} from './components/VideoLayer';
import {KineticTitle} from './components/KineticTitle';
import {WhiteCard} from './components/WhiteCard';
import {NumberedItem} from './components/NumberedItem';
import {LightLeak} from './components/LightLeak';
import {Scrim} from './components/Scrim';
import {CtaArrows} from './components/CtaArrows';
import {Captions} from './components/Caption';
import {client} from './config/client';

// SFX derived from the graphics (measured on the ref: short broadband transients at graphic entrances)
const sfxFor = (g: Resolved) => {
  const out: {file: string; at: number; vol: number}[] = [];
  if (g.type === 'card') {
    out.push({file: 'audio/whoosh.wav', at: g.from - 12, vol: 0.16});
  } else if (g.type === 'numbered') {
    out.push({file: 'audio/pop.wav', at: g.numberFrame, vol: 0.22});
  } else {
    const key = g.rlines.find((l) => l.style === 'key');
    const fr = key ? key.words[0].frame - 6 : g.from;
    out.push({file: key ? 'audio/swish.wav' : 'audio/tick.wav', at: fr, vol: key ? 0.2 : 0.18});
    if (key?.countUp) out.push({file: 'audio/pop.wav', at: key.words[0].frame + 16, vol: 0.18});
    if (key?.strike) out.push({file: 'audio/tick.wav', at: Math.max(...key.words.map((w) => w.frame)) + 10, vol: 0.25});
  }
  return out;
};

export const Section: React.FC<{spec: SectionSpec; music?: boolean}> = ({spec, music = true}) => {
  const {gs, blocks, zoom} = resolveSection(spec);
  const cards = gs.filter((g) => g.type === 'card');
  const musicVol = Math.pow(10, client.music.gainDb / 20);
  return (
    <AbsoluteFill style={{background: client.colors.ink}}>
      <Sequence durationInFrames={spec.videoFrames ?? spec.frames} layout="none"><VideoLayer src={spec.src} keys={zoom} /></Sequence>
      {spec.videoFrames && spec.videoFrames < spec.frames && (
        // tail after the last word: hold the last frame of the cut (never black), muted
        <Sequence from={spec.videoFrames} layout="none"><Freeze frame={spec.videoFrames - 1}><VideoLayer src={spec.src} keys={zoom} muted /></Freeze></Sequence>
      )}
      {gs.filter((g) => g.type !== 'card').map((g, i) => <Scrim key={`sc${i}`} side={g.type === 'cta' ? 'bottom' : g.side ?? (g.type === 'numbered' ? 'right' : 'left')} from={g.from} to={g.to} />)}
      {gs.map((g, i) => g.type === 'card' ? (
        <WhiteCard key={i} lines={g.rlines} from={g.from} to={g.to} underline={g.underline} photo={g.photo} />
      ) : g.type === 'numbered' ? (
        <NumberedItem key={i} number={g.number ?? '1'} numberFrame={g.numberFrame} lines={g.rlines} from={g.from} to={g.to} side={g.side ?? 'right'} x={g.x} y={g.y} />
      ) : g.type === 'cta' ? (
        <React.Fragment key={i}>
          <KineticTitle lines={g.rlines} from={g.from} to={g.to} side="left" x={960} y={g.y ?? 650} maxWidth={1300} />
          <CtaArrows from={g.from} to={g.to} />
        </React.Fragment>
      ) : (
        <KineticTitle key={i} lines={g.rlines} from={g.from} to={g.to} side={g.side ?? 'left'} x={g.x} y={g.y} />
      ))}
      {cards.map((g, i) => <LightLeak key={`in${i}`} at={g.from} />)}
      {cards.filter((g) => g.to < spec.frames - 3).map((g, i) => <LightLeak key={`out${i}`} at={g.to} />)}
      <Captions blocks={blocks} />
      {gs.flatMap(sfxFor).filter((s) => s.at >= 0).map((s, i) => (
        <Sequence key={`sfx${i}`} from={s.at} durationInFrames={30} layout="none"><Audio src={staticFile(s.file)} volume={s.vol} /></Sequence>
      ))}
      {music && <Audio src={staticFile(client.music.file)} loop volume={(f) => musicVol * interpolate(f, [0, 20, spec.frames - 20, spec.frames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />}
    </AbsoluteFill>
  );
};
