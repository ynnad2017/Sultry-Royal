import { createFileRoute } from '@tanstack/react-router';
import App from '../App';
import { bookingsQuery, dashboardQuery } from '../lib/queries';

// Renders in the browser (it uses local storage and gestures); the loader fetches the data on the server with the page.
export const Route = createFileRoute('/')({
  ssr: 'data-only',
  loader: async ({ context }) => {
    void context.queryClient.query(bookingsQuery('Upcoming')).catch(() => {});
    await context.queryClient.query(dashboardQuery).catch(() => {});
  },
  component: App,
});
