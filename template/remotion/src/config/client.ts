// Reads the per-client file (client.config.json). Nothing brand-specific lives in the code.
import cfg from './client.config.json';
export type ClientConfig = Omit<typeof cfg, 'corrections'> & {
  corrections: Record<string, string>;
  faceCenter: {x: number; y: number};
  faceBox: {x0: number; y0: number; x1: number; y1: number};
};
export const client: ClientConfig = {...cfg, faceCenter: cfg.framing.faceCenter, faceBox: cfg.framing.faceBox};
