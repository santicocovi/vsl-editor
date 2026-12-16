import {Config} from '@remotion/cli/config';
import fs from 'fs';
import os from 'os';
// Remotion's downloaded browser can fail to launch from inside ~/Downloads (macOS). If a working copy exists outside it
// (scripts/install.sh puts one in ~/.cache/vsl-tools/browser), use it; otherwise Remotion uses its own.
const candidates = [
  process.env.VSL_BROWSER,
  `${os.homedir()}/.cache/vsl-tools/browser/chrome-headless-shell`,
  `${os.homedir()}/.cache/hh-remotion/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell`,
].filter(Boolean) as string[];
const found = candidates.find((p) => fs.existsSync(p));
if (found) Config.setBrowserExecutable(found);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(Math.max(2, Math.min(6, os.cpus().length - 2)));
