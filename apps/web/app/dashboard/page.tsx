import { listMeetings } from "@meeting-intelligence/db";
import { MainWorkspace } from "@/src/components/main-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const meetings = await listMeetings();
  return <MainWorkspace meetings={meetings} />;
}
