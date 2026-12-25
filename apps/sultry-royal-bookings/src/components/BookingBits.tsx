import { Check, AlertTriangle } from 'lucide-react';

/** Gold seal tick shown next to the name of a client whose appointment is completed. */
export function CompletedTick({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  const s = size === 'md' ? 'w-6 h-6' : 'w-[18px] h-[18px]';
  return (
    <span title="Completed" className={`${s} inline-flex flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-300 to-emerald-600 shadow-[0_0_10px_rgba(16,185,129,0.6)] ring-2 ring-primary/70`}>
      <Check className={size === 'md' ? 'w-4 h-4 text-white' : 'w-3 h-3 text-white'} strokeWidth={3.5} />
    </span>
  );
}

/** Red "Important" note — shown wherever the appointment appears. */
export function ImportantNote({ text, compact, faded }: { text?: string | null; compact?: boolean; faded?: boolean }) {
  if (!text) return null;
  if (compact) {
    return (
      <p className={`flex items-start gap-1 mt-1 text-[11px] font-bold rounded px-1.5 py-0.5 ${faded ? 'note-red-line text-white/70' : 'text-red-300 bg-red-950/50 border border-red-500/40'}`}>
        <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" /><span className="line-clamp-2">{text}</span>
      </p>
    );
  }
  return (
    <div className="rounded-lg border border-red-500/60 bg-red-950/50 p-3 flex gap-2">
      <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
      <div><p className="text-xs uppercase tracking-wider font-extrabold text-red-400">Important</p><p className="text-sm text-white whitespace-pre-wrap">{text}</p></div>
    </div>
  );
}
