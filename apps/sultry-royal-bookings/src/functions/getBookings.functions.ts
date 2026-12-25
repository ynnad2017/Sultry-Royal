import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

const normalize = (p?: string | null) => (p ?? '').replace(/[^0-9]/g, '').slice(-9);

export const getBookings = signedInFn({
  method: 'GET',
  description: 'Fetches all bookings with visit counts linked by client phone number',
})
  .validator(z.object({
    status: z.string().optional(),
    search: z.string().optional(),
  }))
  .handler(async ({ data: input }): Promise<any> => {
    const filters: Record<string, unknown> = {};
    if (input.status) filters.status = input.status;
    if (input.search) filters.clientName = { contains: input.search };

    const [{ records }, { rows }] = await Promise.all([
      zite.bookings.findAll({ filters, limit: 2000 }),
      zite.sql({
        query: `
          SELECT RIGHT(regexp_replace(COALESCE("phoneNumber", ''), '[^0-9]', '', 'g'), 9) AS phone,
                 COUNT(*) FILTER (WHERE "status" = 'Completed') AS completed,
                 COUNT(*) FILTER (WHERE "status" <> 'Cancelled' OR "status" IS NULL) AS total,
                 COALESCE(SUM(COALESCE("price",0) + COALESCE("tips",0)) FILTER (WHERE "status" = 'Completed'), 0) AS paid
          FROM "Bookings"
          GROUP BY 1
        `,
      }),
    ]);

    const visits = new Map<string, { completed: number; total: number; paid: number }>();
    for (const r of rows as any[]) {
      visits.set(r.phone, { completed: Number(r.completed) || 0, total: Number(r.total) || 0, paid: Number(r.paid) || 0 });
    }

    const withVisits = records.map((b) => {
      const v = visits.get(normalize(b.phoneNumber as string));
      return { ...b, completedVisits: v?.completed ?? 0, totalVisits: v?.total ?? 0, totalPaid: v?.paid ?? 0 };
    });

    const sorted = withVisits.sort((a, b) => {
      const aUp = a.status === 'Upcoming' ? 0 : 1;
      const bUp = b.status === 'Upcoming' ? 0 : 1;
      if (aUp !== bUp) return aUp - bUp;
      const da = a.sessionStart ? new Date(a.sessionStart as string).getTime() : 0;
      const db = b.sessionStart ? new Date(b.sessionStart as string).getTime() : 0;
      return aUp === 0 ? da - db : db - da;
    });

    return { bookings: sorted };
  });

export type GetBookingsOutputType = Awaited<ReturnType<typeof getBookings>>;
