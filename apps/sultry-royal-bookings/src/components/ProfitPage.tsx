import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardQuery } from '../lib/queries';
import WeeklyProfit from './WeeklyProfit';
import RevenueBox from './RevenueBox';

export default function ProfitPage() {
  const { data: stats } = useQuery(dashboardQuery);
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="max-w-2xl space-y-4 min-h-[60vh]" onClick={() => setRevealed(true)}>
      {stats && <RevenueBox stats={stats} revealed={revealed} />}
      <div className={revealed ? '' : 'blur-md select-none pointer-events-none'}><WeeklyProfit weeks={stats?.weeks ?? []} /></div>
    </div>
  );
}
