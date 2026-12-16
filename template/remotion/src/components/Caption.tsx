import {client, INK_RGB} from '../config/client';
import {useCurrentFrame} from 'remotion';
import {POPPINS} from '../fonts';
import {Block} from '../lib/captions';
// Measured on the base reference: Poppins 800 ~43px caps, white, soft shadow, rgba(0,0,0,.5) pill,
// pill 72px tall centred at y=736, padding ~20px, radius ~13px. Hard cut between blocks (no animation).
export const Captions: React.FC<{blocks: Block[]; y?: number}> = ({blocks, y = 736}) => {
  const f = useCurrentFrame();
  const b = blocks.find((x) => f >= x.from && f < x.to);
  if (!b) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: (b.y ?? y) - 36, height: 72, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{
        background: `rgba(${INK_RGB},0.5)`, borderRadius: 13, padding: '0 20px', height: 72, display: 'flex', alignItems: 'center',
        fontFamily: POPPINS, fontWeight: 800, fontSize: 43, letterSpacing: '-0.01em', color: client.colors.white, whiteSpace: 'nowrap',
        textShadow: `0 2px 5px rgba(${INK_RGB},0.55)`, lineHeight: 1,
      }}>{b.text}</div>
    </div>
  );
};
