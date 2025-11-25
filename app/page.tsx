import HistoryChart from '@/components/ui/chart/HistoryChart';
import DetailPanel from '@/components/ui/details/DetailsPanel';

export default function Home() {
  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <HistoryChart />
      <DetailPanel />
    </main>
  );
}