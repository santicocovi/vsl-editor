import type {SectionSpec} from './lib/resolve';
import {client} from './config/client';
import edl from './data/edl.json';
const Y = client.colors.key, G = client.colors.gold, R = client.colors.red, INK = client.colors.cardInk;
const E = edl as {total_frames: number; segments: {out_in_f: number}[]};

// FULL VSL. Every graphic is anchored to the phrase Rachel says (anchor/until), never to a fixed second.
// Variety: never the same recipe twice in a row (except the numbered day list, which is one unit).
export const full: SectionSpec = {
  src: 'cut/full.mp4', t0: 0, t1: E.total_frames / 30 + 0.01, frames: E.total_frames,
  cuts: E.segments.map((s) => s.out_in_f),
  hookPush: true,
  punches: [
    {anchor: 'stay with me'}, {anchor: 'harsh news'}, {anchor: 'silently wondering'}, {anchor: 'hello'},
    {anchor: 'I give up hope'}, {anchor: 'Hear me and hear me now'}, {anchor: 'I cannot wait'},
  ],
  graphics: [
    // ---- HOOK
    {type: 'kinetic', side: 'left', anchor: "If you're", until: 'woman', hold: 0.25, hideCaption: true, lines: [
      {text: "If you're a peri or post", style: 'small'}, {text: 'menopausal', style: 'key', color: Y}, {text: 'woman', style: 'small'}]},
    {type: 'kinetic', side: 'right', anchor: 'your belly', until: 'overnight', hold: 0.3, hideCaption: true, lines: [
      {text: 'your belly changed', style: 'small'}, {text: 'shape', style: 'key'}, {text: 'overnight', style: 'serif', color: R}]},
    {type: 'kinetic', side: 'right', y: 300, anchor: 'eating less', until: 'eating healthy', hold: 0.2, hideCaption: true, lines: [
      {text: 'eating less', style: 'title'}, {text: 'moving more', style: 'title'}, {text: 'eating healthy', style: 'title', color: Y}]},
    {type: 'kinetic', side: 'left', anchor: 'but somehow', until: 'worse', hold: 0.35, hideCaption: true, lines: [
      {text: "but somehow the problem's", style: 'small'}, {text: 'getting', style: 'italic'}, {text: 'worse', style: 'key', color: R}]},
    // ---- AUTHORITY
    {type: 'kinetic', side: 'right', anchor: 'founder', until: 'Fitness', hold: 0.4, hideCaption: true, lines: [
      {text: 'founder and CEO of', style: 'small'}, {text: 'MindStrong', style: 'key', color: G}, {text: 'fitness', style: 'italic'}]},
    {type: 'kinetic', side: 'left', anchor: "I've helped over", until: 'women', hold: 0.4, hideCaption: true, lines: [
      {text: "I've helped over", style: 'small'}, {text: '7,000', style: 'key', color: G, countUp: true}, {text: 'menopausal women', style: 'italic'}]},
    {type: 'card', anchor: 'I can promise', until: 'lost', hold: 0.3, underline: true, hideCaption: true, lines: [
      {text: 'I can promise you', style: 'italic'}, {text: 'two things', style: 'key', size: 170},
      {text: '1 you are not broken', style: 'title', size: 92, color: INK},
      {text: '2 all hope is not lost', style: 'title', size: 92, color: INK}]},
    // ---- PROBLEM / MECHANISM
    {type: 'kinetic', side: 'right', anchor: 'is not the same fat', until: 'fat that we', hold: 0.6, hideCaption: true, lines: [
      {text: 'is not the', style: 'small'}, {text: 'same fat', style: 'key', color: R}]},
    {type: 'card', anchor: 'Over 40', until: 'visceral fat', hold: 0.3, underline: true, hideCaption: true, lines: [
      {text: "over 40 it's a whole new beast", style: 'italic'}, {text: 'visceral fat', style: 'key', color: R}]},
    {type: 'kinetic', side: 'right', anchor: "it's actually dangerous", until: 'tissue', hold: 0.3, hideCaption: true, lines: [
      {text: "it's actually", style: 'small'}, {text: 'dangerous', style: 'key', color: R}, {text: 'active tissue', style: 'italic'}]},
    {type: 'kinetic', side: 'left', anchor: 'why are things', until: 'worse', hold: 0.3, hideCaption: true, lines: [
      {text: 'why are things getting', style: 'small'}, {text: 'worse', style: 'key', color: Y}]},
    {type: 'kinetic', side: 'right', anchor: 'the old tool bag', until: 'bag', hold: 0.4, hideCaption: true, lines: [
      {text: 'the old', style: 'small'}, {text: 'tool bag', style: 'key', color: G}]},
    {type: 'kinetic', side: 'left', anchor: 'driving the scale', until: 'direction', hold: 0.3, hideCaption: true, lines: [
      {text: 'driving the scale in the', style: 'small'}, {text: 'opposite', style: 'key', color: R}, {text: 'direction', style: 'small'}]},
    {type: 'card', anchor: 'is this just how', until: 'sentence', hold: 0.4, underline: true, hideCaption: true, lines: [
      {text: 'is this just how life is now', style: 'italic'}, {text: 'absolutely not', style: 'key'},
      {text: 'menopause is not a death sentence', style: 'italic'}]},
    {type: 'kinetic', side: 'left', anchor: 'As estrogen', until: 'spike', hold: 0.3, hideCaption: true, lines: [
      {text: 'as estrogen drops', style: 'small'}, {text: 'cortisol', style: 'key', color: Y}, {text: 'starts to spike', style: 'italic'}]},
    {type: 'kinetic', side: 'right', anchor: 'spiked cortisol', until: 'threat', hold: 0.3, hideCaption: true, lines: [
      {text: 'spiked cortisol equals a', style: 'small'}, {text: 'threat', style: 'key', color: R}]},
    {type: 'card', anchor: 'it stores', until: 'belly', hold: 0.3, underline: true, hideCaption: true, lines: [
      {text: 'it stores more fat', style: 'italic'}, {text: 'meno belly', style: 'key'}]},
    {type: 'kinetic', side: 'right', y: 300, anchor: 'cut calories', until: 'higher and higher', hold: 0.3, hideCaption: true, lines: [
      {text: 'cut calories', style: 'title'}, {text: 'ramp up cardio', style: 'title'}, {text: 'cortisol higher', style: 'title', color: R}]},
    {type: 'kinetic', side: 'left', anchor: 'this is not a willpower', until: 'biology issue', hold: 0.4, hideCaption: true, lines: [
      {text: 'not a willpower issue', style: 'small'}, {text: 'biology', style: 'key', color: G}, {text: 'issue', style: 'italic'}]},
    // ---- SOLUTION / PRODUCT
    {type: 'card', anchor: 'what we need is a new', until: 'menopause', hold: 0.4, underline: true, hideCaption: true, lines: [
      {text: 'what we need is a new tool bag', style: 'italic'}, {text: 'that is exactly why I created', style: 'italic'}, {text: '7 days', style: 'key', color: G}, {text: 'to reduce visceral fat', style: 'title', size: 110},
      {text: 'and menopause', style: 'italic'}]},
    {type: 'kinetic', side: 'right', y: 280, anchor: "there's no supplements", until: 'injections', hold: 0.3, hideCaption: true, lines: [
      {text: "there's no", style: 'small'}, {text: 'supplements', style: 'title', strike: true}, {text: 'pills', style: 'title', strike: true},
      {text: 'injections', style: 'title', strike: true}]},
    {type: 'kinetic', side: 'left', anchor: 'how to actually', until: 'control', hold: 0.3, hideCaption: true, lines: [
      {text: 'how to actually get it under', style: 'small'}, {text: 'control', style: 'key', color: Y}]},
    {type: 'kinetic', side: 'right', anchor: 'like riding a bike', until: 'bike', hold: 0.3, hideCaption: true, lines: [
      {text: 'like riding a', style: 'small'}, {text: 'bike', style: 'key', color: G}]},
    {type: 'card', anchor: 'once your brain', until: 'life', hold: 0.3, underline: true, hideCaption: true, lines: [
      {text: 'once your brain is wired for a skill', style: 'italic'}, {text: "you've got it", style: 'title', size: 120}, {text: 'for life', style: 'key', color: G}]},
    {type: 'kinetic', side: 'left', anchor: 'one video a day', until: 'day', hold: 0.3, hideCaption: true, lines: [
      {text: 'one video', style: 'small'}, {text: 'a day', style: 'key', color: Y}]},
    // ---- THE 7 DAYS (one numbered list)
    {type: 'numbered', side: 'right', number: '1', anchor: 'Day one', reveal: 'all', until: 'visceral fat', hold: 0.2, hideCaption: true, lines: [
      {text: 'subcutaneous fat', style: 'title'}, {text: 'visceral fat', style: 'title', color: Y}]},
    {type: 'numbered', side: 'right', number: '2', anchor: 'Day two', reveal: 'all', until: 'working', hold: 0.2, hideCaption: true, lines: [
      {text: 'why eat less move more', style: 'title'}, {text: 'stops working', style: 'title', color: R}]},
    {type: 'numbered', side: 'right', number: '3 4 5', anchor: 'Days three', reveal: 'all', until: 'gut health', hold: 0.2, hideCaption: true, lines: [
      {text: 'cortisol', style: 'title'}, {text: 'inflammation', style: 'title'}, {text: 'gut health', style: 'title', color: Y}]},
    {type: 'numbered', side: 'right', number: '6', anchor: 'Day six', reveal: 'all', until: 'keys', hold: 0.2, hideCaption: true, lines: [
      {text: 'the holy grail', style: 'title', color: G}, {text: 'three keys', style: 'title'}]},
    {type: 'numbered', side: 'right', number: '7', anchor: 'day seven', reveal: 'all', until: 'steps', hold: 0.3, hideCaption: true, lines: [
      {text: 'next steps', style: 'title'}]},
    // ---- GUIDES (stack)
    {type: 'kinetic', side: 'left', anchor: 'but wait', until: 'more', hold: 0.3, hideCaption: true, lines: [
      {text: 'but wait', style: 'small'}, {text: "there's more", style: 'key', color: Y}]},
    {type: 'card', anchor: 'I am giving you', until: 'menopause guide', hold: 0.4, underline: true, hideCaption: true, lines: [
      {text: 'I am giving you', style: 'italic'}, {text: 'three guides', style: 'key', color: G, size: 150},
      {text: 'cortisol and menopause checklist', style: 'title', size: 70, color: INK},
      {text: 'anti-inflammatory guide', style: 'title', size: 70, color: INK},
      {text: 'complete gut health and menopause guide', style: 'title', size: 70, color: INK}]},
    {type: 'kinetic', side: 'right', anchor: 'yours to keep for life', until: 'life', hold: 0.3, hideCaption: true, lines: [
      {text: 'yours to keep', style: 'small'}, {text: 'for life', style: 'key', color: G}]},
    {type: 'cta', anchor: 'click the link below', until: 'access', hold: 0.4, hideCaption: true, lines: [
      {text: 'click the link below', style: 'key', color: Y}, {text: 'for immediate access', style: 'small'}]},
    // ---- CASE STUDY: DORY
    {type: 'kinetic', side: 'left', anchor: 'Dory is such', until: 'example', hold: 0.3, hideCaption: true, lines: [
      {text: 'Dory', style: 'key', color: G}, {text: 'a shining example', style: 'italic'}]},
    {type: 'kinetic', side: 'right', anchor: 'eating under 900', until: 'a day', hold: 0.4, hideCaption: true, lines: [
      {text: 'eating under', style: 'small'}, {text: '900', style: 'key', color: R}, {text: 'calories a day', style: 'small'}]},
    {type: 'card', anchor: 'the Dory you see', until: 'pounds', hold: 0.6, hideCaption: true, photo: 'dory',
      lines: [{text: 'eating more than twice as many calories', style: 'italic'}, {text: 'down 35 pounds', style: 'key', color: G, size: 150}]},
    {type: 'kinetic', side: 'left', anchor: "this picture's over", until: 'old', hold: 0.3, hideCaption: true, lines: [
      {text: "this picture's over", style: 'small'}, {text: 'six years', style: 'key', color: Y}, {text: 'old', style: 'small'}]},
    {type: 'kinetic', side: 'right', anchor: 'why is no one', until: 'teaching this', hold: 0.3, hideCaption: true, lines: [
      {text: 'why is', style: 'small'}, {text: 'no one', style: 'key', color: R}, {text: 'teaching this', style: 'italic'}]},
    {type: 'card', anchor: 'the best time', until: 'right now', hold: 0.4, underline: true, hideCaption: true, lines: [
      {text: 'the best time to start was 20 years ago', style: 'italic'}, {text: 'the second best time to start is', style: 'italic'},
      {text: 'right now', style: 'key', color: G}]},
    // ---- OFFER
    {type: 'kinetic', side: 'left', anchor: 'this is a', until: 'course', hold: 0.4, hideCaption: true, lines: [
      {text: 'this is a', style: 'small'}, {text: '$300', style: 'key', color: G}, {text: 'course', style: 'italic'}]},
    {type: 'kinetic', side: 'right', anchor: 'should sell for', until: '$299', hold: 1.0, hideCaption: true, lines: [
      {text: 'should sell for', style: 'small'}, {text: '$299', style: 'key', strike: true}]},
    {type: 'card', anchor: "So it's", until: 'keep', hold: 1.0, underline: true, hideCaption: true, lines: [
      {text: "so it's", style: 'italic'}, {text: '19 bucks', style: 'key', color: G}, {text: 'not a subscription', style: 'italic'},
      {text: 'one time yours to keep', style: 'italic'}]},
    // ---- GUARANTEE
    {type: 'kinetic', side: 'left', anchor: "there's no shady", until: 'here', hold: 0.3, hideCaption: true, lines: [
      {text: "there's no", style: 'small'}, {text: 'shady', style: 'key', color: R}, {text: 'marketing here', style: 'small'}]},
    {type: 'card', anchor: 'Within 30', until: 'asked', hold: 0.5, underline: true, hideCaption: true, lines: [
      {text: 'within', style: 'italic'}, {text: '30 days', style: 'key', color: G}, {text: "we'll refund your 19 bucks", style: 'italic'},
      {text: 'no questions asked', style: 'title', size: 120}]},
    // ---- CLOSE / CTA
    {type: 'kinetic', side: 'right', anchor: 'the tool bag of our', until: 'anymore', hold: 0.3, hideCaption: true, lines: [
      {text: 'the tool bag of our 20s and 30s', style: 'small'}, {text: "doesn't work anymore", style: 'serif', color: R}]},
    {type: 'card', anchor: "it doesn't mean we're broken", until: 'new tool bag', hold: 0.3, hideCaption: true, lines: [
      {text: "it doesn't mean", style: 'italic'}, {text: "we're broken", style: 'title', size: 96, color: INK, strike: true},
      {text: 'all hope is lost', style: 'title', size: 96, color: INK, strike: true},
      {text: 'it means we need a', style: 'italic'}, {text: 'new tool bag', style: 'key', color: G, size: 160}]},
    {type: 'cta', anchor: 'Use the link below', until: 'day one', hold: 1.0, hideCaption: true, lines: [
      {text: 'use the link below', style: 'key', color: Y}, {text: 'for immediate access', style: 'small'}]},
  ],
};
