import { JournalDashboard } from "@/components/JournalDashboard";
import { getTradesWithKpis } from "@/lib/trades";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await getTradesWithKpis();
  return <JournalDashboard initialData={initialData} />;
}
