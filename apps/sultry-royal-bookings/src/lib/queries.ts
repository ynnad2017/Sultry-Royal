import { queryOptions } from '@tanstack/react-query';
import { getBookings } from '../functions/getBookings.functions';
import { getDashboardStats } from '../functions/getDashboardStats.functions';

// The first load runs on the server, which has no time zone of its own, so it uses the business's.
const timeZone = () =>
  typeof window === 'undefined' ? 'Europe/Brussels' : Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Brussels';

export const dashboardQuery = queryOptions({
  queryKey: ['bookings', 'dashboard'],
  queryFn: () => getDashboardStats({ data: { timeZone: timeZone() } }),
});

export const bookingsQuery = (status: string) =>
  queryOptions({
    queryKey: ['bookings', 'list', { status }],
    queryFn: () => getBookings({ data: { status: status === 'all' ? undefined : status } }),
  });
