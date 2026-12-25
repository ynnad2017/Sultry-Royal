import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const updateBooking = signedInFn({
  method: 'POST',
  description: 'Updates an existing booking',
})
  .validator(z.object({
    id: z.string(),
    clientName: z.string().optional(),
    phoneNumber: z.string().optional(),
    massageType: z.string().optional(),
    customServiceName: z.string().optional(),
    basePrice: z.number().optional(),
    sessionStart: z.string().optional(),
    status: z.string().optional(),
    notes: z.string().optional(),
    importantNotes: z.string().optional(),
    paymentMethod: z.string().optional(),
    cashAmount: z.number().optional(),
    cardAmount: z.number().optional(),
    extraService: z.number().optional(),
    candiesPrice: z.number().optional(),
    location: z.string().optional(),
    tips: z.number().optional(),
    nationality: z.string().optional(),
    candiesName: z.string().optional(),
    durationMinutes: z.number().optional(),
    clientRating: z.number().min(-5).max(5).optional(),
  }))
  .handler(async ({ data: input }) => {
    const { id, basePrice, durationMinutes, ...rest } = input;
    const record: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rest)) if (v !== undefined) record[k] = v;

    // Recalculate the current total (the original bookedPrice is never touched)
    if (basePrice !== undefined || input.extraService !== undefined || input.candiesPrice !== undefined) {
      const ex = await zite.bookings.findOne({ id });
      const oldExtra = ex?.extraService ?? 0;
      const oldCandies = ex?.candiesPrice ?? 0;
      const base = basePrice ?? (ex?.price ?? 0) - oldExtra - oldCandies;
      record.price = base + (input.extraService ?? oldExtra) + (input.candiesPrice ?? oldCandies);
      record.bookedPrice = record.price;
    }

    // Keep the end time in step with the start time and duration
    if (durationMinutes || input.sessionStart) {
      const ex = await zite.bookings.findOne({ id });
      const start = input.sessionStart ?? (ex?.sessionStart ? new Date(ex.sessionStart as any).toISOString() : null);
      let mins = durationMinutes;
      if (!mins && ex?.sessionStart && ex?.sessionEnd) mins = Math.round((new Date(ex.sessionEnd as any).getTime() - new Date(ex.sessionStart as any).getTime()) / 60000);
      if (start && mins && mins > 0) {
        record.sessionEnd = new Date(new Date(start).getTime() + mins * 60000).toISOString();
        record.durationHours = Math.round((mins / 60) * 100) / 100;
      }
    }

    await zite.bookings.update({ id, record });

    // A rating belongs to the client: copy it to every booking with the same phone number
    if (input.clientRating !== undefined) {
      const { rows } = await zite.sql({ query: `SELECT o."id" FROM "Bookings" o, "Bookings" b WHERE b."id" = '${id.replace(/'/g, "''")}' AND o."id" <> b."id" AND LENGTH(regexp_replace(COALESCE(b."phoneNumber", ''), '[^0-9]', '', 'g')) >= 6 AND RIGHT(regexp_replace(COALESCE(o."phoneNumber", ''), '[^0-9]', '', 'g'), 9) = RIGHT(regexp_replace(COALESCE(b."phoneNumber", ''), '[^0-9]', '', 'g'), 9) LIMIT 200` });
      await Promise.all((rows as { id: string }[]).map((r) => zite.bookings.update({ id: r.id, record: { clientRating: input.clientRating } })));
    }
    return { success: true };
  });
