import type {SectionSpec} from './lib/resolve';
import {client} from './config/client';
const CUT = (f: number) => f / 30; // exact frame of an EDL cut
const Y = client.colors.key, G = client.colors.gold, R = client.colors.red;

// Part A: hook + intro (out 0-44.75 s). Every graphic is anchored to the phrase that triggers it.
export const partA: SectionSpec = {
  src: 'cut/sampleA.mp4', t0: 0, t1: 44.75, frames: 1343,
  zoom: [
    // base x1.16 recentres the face. Framing changes land EXACTLY on the EDL cut frame (458, 830, 1077);
    // emphasis punches ease in over 6 f and out over 8 f, so nothing ever jumps (client feedback v5).
    [0, 1.16, 0], [6.0, 1.21, 0],                                            // hook push
    [6.95, 1.21, 0], [7.15, 1.25, 0], [7.9, 1.25, 0], [8.17, 1.16, 0],       // punch "stay with me"
    [CUT(458), 1.16, 0], [CUT(458), 1.21, 0],                                // EDL cut -> alternate framing
    [CUT(830), 1.21, 0], [CUT(830), 1.16, 0],                                // EDL cut (under the card)
    [CUT(1077), 1.16, 0], [CUT(1077), 1.21, 0],                              // EDL cut (under the card)
    [37.2, 1.21, 0], [37.4, 1.25, 0], [38.3, 1.25, 0], [38.57, 1.21, 0],     // punch "harsh news"
  ],
  graphics: [
    {type: 'kinetic', side: 'left', anchor: "If you're", until: 'woman', hold: 0.25, hideCaption: true, lines: [
      {text: "If you're a peri or post", style: 'small'}, {text: 'menopausal', style: 'key', color: Y}, {text: 'woman', style: 'small'}]},
    {type: 'kinetic', side: 'right', anchor: 'your belly', until: 'overnight', hold: 0.3, hideCaption: true, lines: [
      {text: 'your belly changed', style: 'small'}, {text: 'shape', style: 'key'}, {text: 'overnight', style: 'serif', color: R}]},
    {type: 'kinetic', side: 'right', y: 300, anchor: 'eating less', until: 'eating healthy', hold: 0.2, hideCaption: true, lines: [
      {text: 'eating less', style: 'title'}, {text: 'moving more', style: 'title'}, {text: 'eating healthy', style: 'title', color: Y}]},
    {type: 'kinetic', side: 'left', anchor: 'but somehow', until: 'worse', hold: 0.35, hideCaption: true, lines: [
      {text: "but somehow the problem's", style: 'small'}, {text: 'getting', style: 'italic'}, {text: 'worse', style: 'key', color: R}]},
    {type: 'kinetic', side: 'right', anchor: 'founder', until: 'Fitness', hold: 0.4, hideCaption: true, lines: [
      {text: 'founder and CEO of', style: 'small'}, {text: 'MindStrong', style: 'key', color: G}, {text: 'fitness', style: 'italic'}]},
    {type: 'kinetic', side: 'left', anchor: "I've helped over", until: 'women', hold: 0.4, hideCaption: true, lines: [
      {text: "I've helped over", style: 'small'}, {text: '7,000', style: 'key', color: G, countUp: true}, {text: 'menopausal women', style: 'italic'}]},
    {type: 'card', anchor: 'I can promise', until: 'lost', hold: 0.3, underline: true, hideCaption: true, lines: [
      {text: 'I can promise you', style: 'italic'}, {text: 'two things', style: 'key', size: 170},
      {text: '1 you are not broken', style: 'title', size: 92, color: '#1d1d1d'},
      {text: '2 all hope is not lost', style: 'title', size: 92, color: '#1d1d1d'}]},
    {type: 'kinetic', side: 'right', anchor: 'is not the same fat', until: 'fat that we', hold: 0.6, hideCaption: true, lines: [
      {text: 'is not the', style: 'small'}, {text: 'same fat', style: 'key', color: R}]},
  ],
};

// Part B: offer stretch (out 300.1-322.53 s)
export const partB: SectionSpec = {
  src: 'cut/sampleB.mp4', t0: 300.1, t1: 322.54, frames: 721, videoFrames: 673,
  zoom: [
    [0, 1.16, 0], [10.4, 1.16, 0], [10.6, 1.22, 0], [11.6, 1.22, 0], [11.87, 1.16, 0], // punch on the struck price (eased)
    [14.3, 1.16, 0], [16.6, 1.2, 0],                                 // slow push into the $19 card
  ],
  graphics: [
    {type: 'kinetic', side: 'left', anchor: 'this is a', until: 'course', hold: 0.4, hideCaption: true, lines: [
      {text: 'this is a', style: 'small'}, {text: '$300', style: 'key', color: G}, {text: 'course', style: 'italic'}]},
    {type: 'kinetic', side: 'right', anchor: 'should sell for', until: '$299', hold: 1.0, hideCaption: true, lines: [
      {text: 'should sell for', style: 'small'}, {text: '$299', style: 'key', strike: true}]},
    {type: 'card', anchor: "So it's", until: 'keep', hold: 1.0, underline: true, hideCaption: true, lines: [
      {text: "so it's", style: 'italic'}, {text: '19 bucks', style: 'key', color: G}, {text: 'not a subscription', style: 'italic'},
      {text: 'one time yours to keep', style: 'italic'}]},
  ],
};

