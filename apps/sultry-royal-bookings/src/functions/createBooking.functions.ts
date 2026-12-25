import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const createBooking = signedInFn({
  method: 'POST',
  description: 'Creates a new booking appointment',
})
  .validator(z.object({
    clientName: z.string().min(1),
    phoneNumber: z.string().min(1),
    massageType: z.string(),
    customServiceName: z.string().optional(),
    sessionStart: z.string(),
    notes: z.string().optional(),
    importantNotes: z.string().optional(),
    paymentMethod: z.string().optional(),
    cashAmount: z.number().optional(),
    cardAmount: z.number().optional(),
    extraService: z.number().optional(),
    candiesPrice: z.number().optional(),
    customPrice: z.number(),
    durationMinutes: z.number().optional(),
    location: z.string().optional(),
    tips: z.number().optional(),
    nationality: z.string().optional(),
    candiesName: z.string().optional(),
  }))
  .handler(async ({ data: input }): Promise<any> => {
    const phone = input.phoneNumber.replace(/[^0-9]/g, '').slice(-9);
    const { rows } = await zite.sql({
      query: `SELECT COUNT(*) AS n FROM "Bookings" WHERE "status" = 'Completed' AND RIGHT(regexp_replace(COALESCE("phoneNumber", ''), '[^0-9]', '', 'g'), 9) = '${phone}'`,
    });
    const visits = Number((rows[0] as any)?.n) || 0;
    const total = input.customPrice + (input.extraService ?? 0) + (input.candiesPrice ?? 0);
    const split = input.paymentMethod === 'Split';

    const booking = await zite.bookings.create({
      record: {
        clientName: input.clientName,
        phoneNumber: input.phoneNumber,
        massageType: input.massageType,
        customServiceName: input.customServiceName || null,
        price: total,
        bookedPrice: total,
        extraService: input.extraService ?? null,
        candiesPrice: input.candiesPrice ?? null,
        sessionStart: input.sessionStart,
        ...(input.durationMinutes ? {
          sessionEnd: new Date(new Date(input.sessionStart).getTime() + input.durationMinutes * 60000).toISOString(),
          durationHours: Math.round((input.durationMinutes / 60) * 100) / 100,
        } : {}),
        status: 'Upcoming',
        location: input.location || null,
        tips: input.tips ?? null,
        nationality: input.nationality || null,
        candiesName: input.candiesName || null,
        visitCount: visits + 1,
        notes: input.notes ?? null,
        importantNotes: input.importantNotes ?? null,
        paymentMethod: input.paymentMethod ?? null,
        cashAmount: split ? input.cashAmount ?? 0 : null,
        cardAmount: split ? input.cardAmount ?? 0 : null,
        reminder1DaySent: false,
        reminder3HoursSent: false,
        reminder1HourSent: false,
      },
    });

    return { booking };
  });
