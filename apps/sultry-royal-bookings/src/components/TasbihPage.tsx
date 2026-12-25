import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

const ADHKAR = [
  { text: 'سبحان الله و بحمده', target: 100 },
  { text: 'سبحان الله العظيم و بحمده', target: 100 },
  { text: 'استغفر الله', target: 100 },
  { text: 'لا حول و لا قوة إلا بالله', target: 100 },
  { text: 'ربي إني لما أنزلت إلي من خير فقير', target: 10 },
  { text: 'اللهم صلي و سلم و بارك على محمد', target: 10 },
  { text: 'لا إله إلا الله وحده لا شريك له، له الملك و له الحمد و هو على كل شيء قدير', target: 100 },
  { text: 'سبحان الله العظيم', target: 100 },
  { text: 'الحمد لله', target: 100 },
];
const KEY = 'sr-tasbih', TKEY = 'sr-tasbih-total';
const load = (k: string): number[] => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
const GOLD = 'hsl(var(--primary))', RED = 'hsl(var(--primary) / .25)';
const PRAISE = ['بارك الله فيك', 'هذه في ميزان حسناتك', 'أعطاك الله رزق الجنة', 'جعلها الله نورا لك يوم القيامة', 'رفع الله قدرك', 'ثقل الله بها ميزانك', 'غفر الله لك ولوالديك', 'أحسنت، الله يحفظك', 'ماشاء الله', 'بارك الله فيك', 'رزقك الله خيرا مباركا', 'تقبل الله منك', 'جزاك الله خيرا', 'زادك الله نورا', 'الله يرضى عليك'];
const BURST = ['🎊', '🎉', '✨', '🌟', '💛', '👑', '🕌'];

export default function TasbihPage() {
  const [counts, setCounts] = useState<number[]>(() => { const c = load(KEY); return ADHKAR.map((_, i) => c[i] ?? 0); });
  // Totals: never cleared by "Reset" — keeps the full count shown on the list below
  const [totals, setTotals] = useState<number[]>(() => { const t = load(TKEY), c = load(KEY); return ADHKAR.map((_, i) => t[i] ?? c[i] ?? 0); });
  const [idx, setIdx] = useState(0);
  const [praise, setPraise] = useState<string | null>(null);
  const persist = (c: number[], t: number[]) => { setCounts(c); setTotals(t); localStorage.setItem(KEY, JSON.stringify(c)); localStorage.setItem(TKEY, JSON.stringify(t)); };
  const d = ADHKAR[idx], n = counts[idx], rounds = Math.floor(totals[idx] / d.target), done = n > 0 && n % d.target === 0;
  const pct = done ? 1 : (n % d.target) / d.target, R = 110, C = 2 * Math.PI * R;

  const tap = () => {
    persist(counts.map((x, i) => (i === idx ? x + 1 : x)), totals.map((x, i) => (i === idx ? x + 1 : x)));
    const hit = (n + 1) % d.target === 0;
    navigator.vibrate?.(hit ? [80, 60, 80] : 12);
    if (hit) { setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)]); setTimeout(() => setPraise(null), 3200); }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-primary/60 p-3 pb-4 -mx-1 text-center space-y-3 bg-[radial-gradient(circle_at_50%_20%,hsl(var(--primary)/.25),#000_70%)]" dir="rtl">
      <Praise text={praise} />

      <div className="flex items-center justify-between gap-2 rounded-full bg-black/70 border border-primary/50 px-1 py-0.5 backdrop-blur" dir="ltr">
        <button onClick={() => setIdx((idx + ADHKAR.length - 1) % ADHKAR.length)} className="p-1 text-primary"><ChevronLeft className="w-5 h-5" strokeWidth={1.25} /></button>
        <AnimatePresence mode="wait">
          <motion.p key={idx} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="font-arabic text-base sm:text-lg font-bold glow-gold flex-1 leading-snug line-clamp-2" dir="rtl">{d.text}</motion.p>
        </AnimatePresence>
        <button onClick={() => setIdx((idx + 1) % ADHKAR.length)} className="p-1 text-primary"><ChevronRight className="w-5 h-5" strokeWidth={1.25} /></button>
      </div>

      <button data-no-swipe onClick={tap} className="relative mx-auto block w-[230px] h-[230px] rounded-full active:scale-95 transition-transform select-none" style={{ WebkitTapHighlightColor: 'transparent' }}>
        <span className="tasbih-ring absolute inset-0 rounded-full border-2 border-primary/60" />
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/90 via-primary/40 to-primary p-[6px] shadow-[0_0_34px_hsl(var(--primary)/.5)]">
          <div className="relative w-full h-full rounded-full overflow-hidden">
            <img src="https://images.fillout.com/829516/dvc5hd1lfz/generated-images/pCDV1FybgMSX5pr4PWjNKu/img_k0iSGNg18O9cMEjn.jpg" alt="Quran" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/55" />
          </div>
        </div>
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 270 270">
          <circle cx="135" cy="135" r={R} stroke={RED} strokeOpacity=".45" strokeWidth="12" fill="none" />
          <circle cx="135" cy="135" r={R} stroke={done ? 'hsl(145 70% 50%)' : GOLD} strokeWidth="12" fill="none" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: 'stroke-dashoffset .25s', filter: 'drop-shadow(0 0 8px hsl(var(--primary-light)))' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-arabic text-base font-bold glow-gold mb-1">الله ذو الجلال و الإكرام</span>
          <AnimatePresence mode="popLayout">
            <motion.span key={n} initial={{ opacity: 0, y: -30, scale: 1.4 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40 }} transition={{ duration: 0.25 }}
              className={`font-serif text-6xl font-bold ${done ? 'done-glow' : 'glow-gold'}`}>{n}</motion.span>
          </AnimatePresence>
          <span className="text-sm text-white font-bold mt-1 drop-shadow" dir="ltr">target {d.target} · round {rounds}</span>
          {done && <span className="font-arabic text-lg glow-gold mt-1">ما شاء الله ✨</span>}
        </div>
      </button>

      <div className="grid grid-cols-3 gap-1.5">
        {ADHKAR.map((a, i) => (
          <button key={i} onClick={() => setIdx(i)} className={`rounded-xl px-1 py-1.5 border font-arabic text-[11px] leading-tight transition-all ${i === idx ? 'border-primary bg-primary/25 text-white font-bold' : 'border-primary/25 bg-black/70 text-primary'}`}>
            {a.text}
            <span className="block font-sans text-[9px] mt-0.5 font-bold text-white" dir="ltr">Total <span className="text-primary">{totals[i]}</span> · {Math.floor(totals[i] / a.target)}r</span>
          </button>
        ))}
      </div>

      <button onClick={() => persist(counts.map((x, i) => (i === idx ? 0 : x)), totals)} title="Reset circle only — totals are kept" className="mx-auto flex flex-col items-center justify-center w-11 h-11 rounded-full text-white bg-black/70 border border-primary shadow-[0_0_12px_hsl(var(--primary)/.4)]" dir="ltr">
        <RotateCcw className="w-4 h-4 text-primary" strokeWidth={1.5} /><span className="text-[9px] font-bold mt-0.5">Reset</span>
      </button>
    </div>
  );
}

function Praise({ text }: { text: string | null }) {
  return (
    <AnimatePresence>
      {text && (
        <motion.div key={text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/60">
          {BURST.concat(BURST).map((e, i) => (
            <motion.span key={i} className="absolute text-3xl" initial={{ x: 0, y: 0, scale: 0 }}
              animate={{ x: Math.cos((i / 14) * Math.PI * 2) * 150, y: Math.sin((i / 14) * Math.PI * 2) * 150, scale: [0, 1.4, 1], opacity: [1, 1, 0] }}
              transition={{ duration: 1.8, ease: 'easeOut' }}>{e}</motion.span>
          ))}
          <motion.div initial={{ scale: 0.3, rotate: -8 }} animate={{ scale: [0.3, 1.25, 1], rotate: 0 }} transition={{ duration: 0.6 }}
            className="rounded-3xl border-2 border-primary bg-black/85 px-8 py-5 shadow-[0_0_40px_hsl(var(--primary)/.6)]">
            <p className="text-2xl">🎊</p>
            <p className="font-arabic text-4xl font-bold glow-gold">{text}</p>
            <p className="text-xs text-white/70 mt-1" dir="ltr">Target completed</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
