import { motion } from 'framer-motion';

const DROPS = [
  { left: '8%', delay: 0, h: 12 },
  { left: '30%', delay: 2.4, h: 16 },
  { left: '52%', delay: 1.2, h: 10 },
  { left: '74%', delay: 3.6, h: 14 },
  { left: '92%', delay: 4.8, h: 11 },
];
const DUR = 6;
const TIMES = [0, 0.4, 0.55, 1];

export default function GoldDripTitle({ text, className = '', drops = true }: { text: string; className?: string; drops?: boolean }) {
  return (
    <span className={`relative inline-block ${className}`}>
      <span className="gold-drip-text">{text}</span>
      {drops && DROPS.map((d, i) => (
        <span key={i} className="absolute top-[80%] -translate-x-1/2" style={{ left: d.left }}>
          {/* teardrop: round & big at the bottom, slim point at top; fades as it falls */}
          <motion.svg
            width="8" height="12" viewBox="0 0 8 12"
            className="absolute left-1/2 -translate-x-1/2 top-0"
            style={{ filter: 'drop-shadow(0 0 4px hsl(var(--primary-light) / 0.9))' }}
            animate={{ y: [0, d.h - 4, d.h, d.h + 26], opacity: [0, 1, 1, 0], scale: [0.3, 1, 1, 0.75] }}
            transition={{ duration: DUR, delay: d.delay, repeat: Infinity, times: TIMES, ease: 'easeIn' }}
          >
            <defs>
              <radialGradient id={`tear${i}`} cx="35%" cy="65%" r="70%">
                <stop offset="0%" stopColor="hsl(50 100% 88%)" />
                <stop offset="55%" style={{ stopColor: "hsl(var(--primary))" }} />
                <stop offset="100%" stopColor="hsl(38 70% 32%)" />
              </radialGradient>
            </defs>
            <path d="M4 0 C4.6 3 8 5.6 8 8.2 A4 4 0 0 1 0 8.2 C0 5.6 3.4 3 4 0 Z" fill={`url(#tear${i})`} />
          </motion.svg>
        </span>
      ))}
    </span>
  );
}
