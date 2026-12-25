import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SRLogo } from './SRLogo';

export default function WelcomeScreen({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState(0);
  const [frozen, setFrozen] = useState(false);
  const [quote] = useState(() => {
    const last = Number(localStorage.getItem('sr-quote') ?? -1);
    let i = Math.floor(Math.random() * QUOTES.length);
    if (i === last) i = (i + 1) % QUOTES.length;
    localStorage.setItem('sr-quote', String(i));
    return QUOTES[i];
  });

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 500);
    const t2 = setTimeout(() => setPhase(2), 1300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  useEffect(() => {
    if (frozen) return;
    const t3 = setTimeout(() => setPhase(3), 6600);
    const t4 = setTimeout(() => onComplete(), 7000);
    return () => { clearTimeout(t3); clearTimeout(t4); };
  }, [frozen, onComplete]);

  return (
    <AnimatePresence>
      {phase < 3 && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background"
          exit={{ opacity: 0 }}
          onClick={() => { if (frozen) { setPhase(3); onComplete(); } else setFrozen(true); }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        >
          {/* Radial glow */}
          <motion.div
            className="absolute w-64 h-64 rounded-full"
            style={{ background: 'radial-gradient(circle, hsla(43,74%,49%,0.12) 0%, transparent 70%)' }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1.5, opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />

          {/* Spinning crown logo */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <SRLogo size="lg" />
          </motion.div>

          {/* Title */}
          <motion.h1
            className="font-serif text-2xl sm:text-3xl font-bold mt-5 text-gold-gradient text-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: phase >= 1 ? 1 : 0, y: phase >= 1 ? 0 : 16 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            SULTRY ROYAL
          </motion.h1>

          {/* Tagline */}
          <motion.p
            className="text-sm sm:text-base text-muted-foreground mt-2 tracking-[0.3em] uppercase text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase >= 2 ? 1 : 0 }}
            transition={{ duration: 0.35 }}
          >
            Welcome to Sultry Royal Booking
          </motion.p>
          <motion.p className="font-serif italic text-primary mt-1 text-center" initial={{ opacity: 0 }} animate={{ opacity: phase >= 2 ? 1 : 0 }} transition={{ duration: 0.6, delay: 0.3 }}>by Malik</motion.p>
          <motion.p className="font-serif italic text-white/90 text-base mt-5 px-8 max-w-sm text-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: phase >= 2 ? 1 : 0, y: phase >= 2 ? 0 : 8 }} transition={{ duration: 0.8, delay: 0.7 }}>
            “{quote}”
          </motion.p>
          <div className="mt-8 w-48 h-1 rounded-full bg-white/10 overflow-hidden">
            <motion.div className="h-full bg-primary" initial={{ width: 0 }} animate={{ width: frozen ? undefined : '100%' }} transition={{ duration: 6.8, ease: 'linear' }} />
          </div>


          {/* Sparkles */}
          {phase >= 1 && (
            <>
              <Sparkle style={{ top: '30%', left: '20%' }} delay={0} />
              <Sparkle style={{ top: '25%', right: '25%' }} delay={0.2} />
              <Sparkle style={{ bottom: '30%', left: '30%' }} delay={0.4} />
              <Sparkle style={{ bottom: '25%', right: '20%' }} delay={0.1} />
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Sparkle({ style, delay }: { style?: React.CSSProperties; delay: number }) {
  return (
    <motion.div
      className="absolute"
      style={style}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: [0, 1, 0], scale: [0, 1, 0] }}
      transition={{ duration: 1.2, delay, repeat: 3, ease: 'easeInOut' }}
    >
      <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'hsl(var(--primary))' }} />
    </motion.div>
  );
}

const QUOTES = [
  'Breathe in calm, breathe out the world — your moment of luxury begins here.',
  'Relaxation is not a luxury, it is the art of caring for yourself.',
  'Let every tension melt away, one gentle touch at a time.',
  'Your body deserves the royal treatment — today and every day.',
  'Slow down, unwind, and let the warmth of the oils restore you.',
  'True wellness begins where stress ends.',
  'In stillness, the body heals and the mind finds peace.',
  'A royal touch for a calm mind and a light body.',
  'Candles, silence and soothing hands — your sanctuary awaits.',
  'Every great day starts with a body at ease.',
  'Let go of the noise; this moment is only yours.',
  'Deep breaths, warm hands, pure relaxation.',
  'Pamper the body, and the soul will follow.',
  'Luxury is feeling completely at peace in your own skin.',
  'Rest is not idleness — it is where your strength is reborn.',
  'Melt into the moment and let the day fall away.',
  'Soft light, warm oils, quiet mind — welcome home to yourself.',
  'Gentle pressure, deep release, total calm.',
  'Where tension ends, true luxury begins.',
  'A calm body carries a peaceful heart.',
  'Treat yourself like royalty — because you are.',
  'Unwind slowly; nothing outside this room matters now.',
  'Healing hands, a quiet room, and all the time you need.',
  'Breathe deeply. Relax fully. Glow naturally.',
  'The finest gift you can give yourself is an hour of peace.',
  'Silence the world and listen to your body.',
  'Let the warmth flow in and the worries flow out.',
  'Elegance is a relaxed body and a rested mind.',
  'Your sanctuary of calm is always one breath away.',
  'Indulge the senses, renew the spirit.',
];
