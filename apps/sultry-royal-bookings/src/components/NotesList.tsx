import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Feather, Plus, X } from 'lucide-react';

const KEY = 'sr-personal-notes-list';

function loadNotes(): string[] {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
    const legacy = localStorage.getItem('sr-personal-notes');
    return legacy ? legacy.split('\n').filter((l) => l.trim()) : [];
  } catch {
    return [];
  }
}

const TILTS = ['-rotate-1', 'rotate-1', 'rotate-0', '-rotate-[.5deg]', 'rotate-[.5deg]'];

function NoteCard({ text, i, onChange, onRemove }: { text: string; i: number; onChange: (v: string) => void; onRemove: () => void }) {
  return (
    <motion.li layout initial={{ opacity: 0, scale: 0.85, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }}
      className={`relative rounded-2xl px-4 pt-5 pb-3 ${TILTS[i % TILTS.length]} bg-gradient-to-br from-primary/25 via-black/80 to-black border border-primary/50 shadow-[0_8px_24px_rgba(0,0,0,.5),0_0_12px_hsl(var(--primary)/.2)]`}>
      <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-4 rounded-sm bg-primary/60 shadow" />
      <span className="absolute top-2 left-3 text-[10px] font-bold text-primary/80">#{i + 1}</span>
      <textarea value={text} onChange={(e) => onChange(e.target.value)} rows={1}
        ref={(el) => { if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } }}
        onInput={(e) => { const el = e.currentTarget; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }}
        className="notes-font w-full bg-transparent text-white text-2xl leading-snug outline-none resize-none overflow-hidden" />
      <button onClick={onRemove} aria-label="Delete note" className="absolute top-2 right-2 text-white/60 hover:text-white"><X className="w-4 h-4" /></button>
    </motion.li>
  );
}

export default function NotesList() {
  const [notes, setNotes] = useState<string[]>(loadNotes);
  const [draft, setDraft] = useState('');

  const save = (next: string[]) => {
    setNotes(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const add = () => {
    if (!draft.trim()) return;
    save([draft.trim(), ...notes]);
    setDraft('');
  };

  return (
    <div className="space-y-4">
      <div className="theme-fade rounded-2xl p-3 flex gap-2 items-center">
        <Feather className="w-5 h-5 gold-icon flex-shrink-0" />
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Write a thought…"
          className="notes-font flex-1 bg-transparent text-white text-2xl placeholder:text-white/40 outline-none" />
        <button onClick={add} aria-label="Add note" className="btn-gold rounded-full w-10 h-10 flex items-center justify-center"><Plus className="w-5 h-5" /></button>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AnimatePresence>
          {notes.map((n, i) => (
            <NoteCard key={`${i}-${notes.length}`} i={i} text={n}
              onChange={(v) => save(notes.map((x, j) => (j === i ? v : x)))}
              onRemove={() => save(notes.filter((_, j) => j !== i))} />
          ))}
        </AnimatePresence>
      </ul>
      {notes.length === 0 && <p className="notes-font text-center text-2xl text-muted-foreground py-8">Your royal notebook is empty ✨</p>}
    </div>
  );
}
