import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parse } from 'date-fns';
import { Paperclip, Trash2, Receipt, FileText, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import { Button } from '@project/components/ui/button';
import { DatePicker } from '@project/components/ui/date-picker';
import { Skeleton } from '@project/components/ui/skeleton';
import { listReceipts, saveReceipt, deleteReceipt } from '../functions/receipts.functions';

const isPdf = (u: string) => /\.pdf($|\?)/i.test(u);
async function download(url: string, name: string) {
  try {
    const blob = await (await fetch(url)).blob();
    const ext = isPdf(url) ? 'pdf' : (blob.type.split('/')[1] || 'jpg');
    const file = new File([blob], `${name.replace(/\W+/g, '-')}.${ext}`, { type: blob.type });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }).catch(() => {}); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  } catch { window.open(url, '_blank'); }
}

const receiptsQuery = { queryKey: ['receipts'], queryFn: () => listReceipts() };

/** Snap a receipt, add a description and date, and keep it safe. */
export default function ReceiptsPage() {
  const qc = useQueryClient();
  const { data, isPending } = useQuery(receiptsQuery);
  const { upload, isUploading } = useUpload();
  const [file, setFile] = useState<File | null>(null);
  const [desc, setDesc] = useState(''); const [amount, setAmount] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [big, setBig] = useState<string | null>(null);
  const add = useMutation({
    mutationFn: async () => {
      if (!file || !date) throw new Error('Choose a picture or file and pick a date');
      const { url } = await upload(file);
      await saveReceipt({ data: { description: desc.trim(), date: format(date, 'yyyy-MM-dd'), amount: parseFloat(amount.replace(',', '.')) || null, photoUrl: url, filename: file.name } });
    },
    onSuccess: () => { toast.success('Receipt saved'); setFile(null); setDesc(''); setAmount(''); return qc.invalidateQueries({ queryKey: ['receipts'] }); },
    onError: (e) => toast.error(e.message),
  });
  const del = useMutation({ mutationFn: (id: string) => deleteReceipt({ data: { id } }), onSuccess: () => qc.invalidateQueries({ queryKey: ['receipts'] }), onError: () => toast.error('Could not delete') });
  const cls = 'w-full rounded-md bg-black/70 border-2 border-primary/50 px-3 h-10 text-white font-semibold outline-none focus:border-primary placeholder:text-white/50 placeholder:font-normal';

  return (
    <div className="max-w-2xl space-y-4">
      <div className="glass-panel rounded-xl p-3 bg-black/60 space-y-2">
        <label className="flex items-center justify-center gap-2 h-24 rounded-xl border-2 border-dashed border-primary/60 text-primary font-bold cursor-pointer overflow-hidden">
          {!file ? <><Paperclip className="w-6 h-6" /> Choose a picture, file or PDF</>
            : file.type.startsWith('image/') ? <img src={URL.createObjectURL(file)} alt="" className="h-full object-contain" />
            : <span className="flex items-center gap-2 px-3 text-white text-sm truncate"><FileText className="w-6 h-6 text-primary flex-shrink-0" />{file.name}</span>}
          <input type="file" accept="image/*,application/pdf,.pdf" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description (e.g. massage oil)" className={cls} />
        <div className="grid grid-cols-2 gap-2">
          <DatePicker value={date} onChange={setDate} />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="Amount € (optional)" className={cls} />
        </div>
        <Button className="w-full btn-gold h-11" disabled={add.isPending || isUploading || !file} onClick={() => add.mutate()}>{add.isPending ? 'Saving…' : 'Save receipt'}</Button>
      </div>
      {isPending ? <Skeleton className="h-24 rounded-xl" /> : !data?.length ? <p className="text-center text-primary py-6">No receipts yet</p> : (
        <div className="grid grid-cols-2 gap-2">
          {data.map((r) => (
            <div key={r.id} className="rounded-xl bg-black/75 border-2 border-primary/50 overflow-hidden">
              {r.photo && isPdf(r.photo) ? <a href={r.photo} target="_blank" rel="noreferrer" className="h-32 flex flex-col items-center justify-center gap-1 text-primary"><FileText className="w-10 h-10" /><span className="text-xs">Open PDF</span></a>
                : r.photo ? <button onClick={() => setBig(r.photo)} className="block w-full"><img src={r.photo} alt="" className="w-full h-32 object-cover" /></button>
                : <div className="h-32 flex items-center justify-center"><Receipt className="w-8 h-8 text-primary" /></div>}
              <div className="p-2">
                <p className="text-white text-sm font-bold line-clamp-2">{r.description || 'Receipt'}</p>
                <div className="flex items-center justify-between text-[11px] text-primary mt-0.5">
                  <span>{r.date ? format(parse(r.date, 'yyyy-MM-dd', new Date()), 'd MMM yyyy') : ''}{r.amount != null ? ` · €${r.amount}` : ''}</span>
                  <span className="flex items-center gap-3">
                    {r.photo && <button onClick={() => download(r.photo!, r.description || 'receipt')} className="text-primary" title="Save to phone"><Download className="w-4 h-4" /></button>}
                    <button onClick={() => del.mutate(r.id)} className="text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {big && <button onClick={() => setBig(null)} className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"><img src={big} alt="Receipt" className="max-h-full max-w-full rounded-lg" /></button>}
    </div>
  );
}
