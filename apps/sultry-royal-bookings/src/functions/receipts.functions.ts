import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const listReceipts = signedInFn({ method: 'GET', description: 'Lists saved receipt photos, newest first' })
  .handler(async () => {
    const { records } = await zite.receipts.findAll({ sort: [{ field: 'receiptDate', direction: 'desc' }], limit: 500 });
    return records.map((r) => ({ id: r.id, description: r.description ?? '', date: r.receiptDate ?? '', amount: r.amount ?? null, photo: r.photo?.[0]?.url ?? null }));
  });

export const saveReceipt = signedInFn({ method: 'POST', description: 'Saves a new receipt photo or edits one' })
  .validator(z.object({ id: z.string().optional(), description: z.string().max(500), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), amount: z.number().nullable().optional(), photoUrl: z.string().url().optional(), filename: z.string().max(200).optional() }))
  .handler(async ({ data }) => {
    const record: Record<string, unknown> = { description: data.description, receiptDate: data.date, amount: data.amount ?? null };
    if (data.photoUrl) record.photo = [{ url: data.photoUrl, filename: `receipt-${data.date}.${(data.filename?.split('.').pop() || 'jpg').toLowerCase()}` }];
    if (data.id) await zite.receipts.update({ id: data.id, record });
    else await zite.receipts.create({ record });
  });

export const deleteReceipt = signedInFn({ method: 'POST', description: 'Deletes a receipt' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => { await zite.receipts.delete({ id: data.id }); });
