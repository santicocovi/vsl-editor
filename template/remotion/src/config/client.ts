// Reads the per-client file (client.config.json). Nothing brand-specific lives in the code.
import cfg from './client.config.json';
export type ClientConfig = Omit<typeof cfg, 'corrections'> & {
  corrections: Record<string, string>;
  faceCenter: {x: number; y: number};
  faceBox: {x0: number; y0: number; x1: number; y1: number};
};
export const client: ClientConfig = {...cfg, faceCenter: cfg.framing.faceCenter, faceBox: cfg.framing.faceBox};
// brand-driven neutrals: "white" (light text) and "ink" (shadows, scrims, pills) come from the config, never hard-coded
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
export const INK_RGB = rgb(client.colors.ink);
export const LIGHT_RGB = rgb(client.colors.white);
