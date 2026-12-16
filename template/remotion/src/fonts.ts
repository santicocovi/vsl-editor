// Fonts by role, chosen in client.config.json (display = big keys, text = captions/titles, serif = accent words).
import {loadFont as anton} from '@remotion/google-fonts/Anton';
import {loadFont as bebas} from '@remotion/google-fonts/BebasNeue';
import {loadFont as oswald} from '@remotion/google-fonts/Oswald';
import {loadFont as archivo} from '@remotion/google-fonts/ArchivoBlack';
import {loadFont as montserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as poppins} from '@remotion/google-fonts/Poppins';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import {loadFont as playfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as dmserif} from '@remotion/google-fonts/DMSerifDisplay';
import {loadFont as lora} from '@remotion/google-fonts/Lora';
import {loadFont as fraunces} from '@remotion/google-fonts/Fraunces';
import {loadFont as karla} from '@remotion/google-fonts/Karla';
import {client} from './config/client';
type Loader = (style?: string, opts?: Record<string, unknown>) => {fontFamily: string};
const L: Record<string, Loader> = {
  'Anton': anton as Loader, 'Bebas Neue': bebas as Loader, 'Oswald': oswald as Loader, 'Archivo Black': archivo as Loader,
  'Montserrat': montserrat as Loader, 'Poppins': poppins as Loader, 'Inter': inter as Loader,
  'Playfair Display': playfair as Loader, 'DM Serif Display': dmserif as Loader, 'Lora': lora as Loader,
  'Fraunces': fraunces as Loader, 'Karla': karla as Loader,
};
const load = (name: string, style: string, weights: string[]) => {
  const f = L[name];
  if (!f) throw new Error(`Font "${name}" not supported: add its @remotion/google-fonts loader to fonts.ts`);
  try {return f(style, {weights, subsets: ['latin']}).fontFamily;} catch {return f(style, {subsets: ['latin']}).fontFamily;}
};
export const ANTON = load(client.fonts.display, 'normal', ['400']);
export const POPPINS = load(client.fonts.text, 'normal', ['400', '500', '600', '700', '800']);
try {load(client.fonts.text, 'italic', ['400', '500', '600']);} catch {/* family without italics */}
export const PLAYFAIR = load(client.fonts.serif, 'italic', ['700', '800']);
