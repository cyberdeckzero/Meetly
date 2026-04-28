export default function MeetingPage({
  params,
}: {
  params: { meetingId: string };
}) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Meeting {params.meetingId}</h1>
      <p className="text-muted-foreground">Meeting details coming soon</p>
    </div>
  );
}
