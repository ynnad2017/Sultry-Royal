import { motion } from 'framer-motion';
import SantaHat from './SantaHat';
import { SPIN, daysSinceStart } from './SRLogo';

/** MALIK turning like the logo, with a Santa hat. Tapping it opens a new booking. */
export default function DroppingName({ text = 'MALIK', onClick, showDays }: { text?: string; onClick?: () => void; showDays?: boolean }) {
  return (
    <button type="button" onClick={onClick} className="w-full flex flex-col items-center select-none" aria-label={`${text}, new booking`}>
      <span className="relative inline-block" style={{ perspective: 400 }}>
        <motion.span
          animate={{ rotateY: [0, 360], filter: ['drop-shadow(0 0 2px hsl(var(--primary) / 0.3))', 'drop-shadow(0 0 10px hsl(var(--primary) / 0.85))', 'drop-shadow(0 0 2px hsl(var(--primary) / 0.3))'] }}
          transition={{ rotateY: SPIN, filter: { duration: 3, repeat: Infinity } }}
          className="inline-block text-xl min-[380px]:text-2xl bubble-gold"
        >
          {text}
        </motion.span>
        <SantaHat className="absolute -top-3.5 -left-2.5 w-7 h-6 -rotate-[18deg]" />
      </span>
      {showDays && <span className="-mt-0.5 px-2 rounded-full btn-gold text-[10px] font-extrabold leading-4">{daysSinceStart()}</span>}
    </button>
  );
}
