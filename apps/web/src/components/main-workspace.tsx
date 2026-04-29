"use client";

type WorkspaceMeeting = {
  id: string;
  title: string;
};

export function MainWorkspace({ meetings }: { meetings: WorkspaceMeeting[] }) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Your Meetings</h1>
      <div className="grid gap-4">
        {meetings.length === 0 ? (
          <p className="text-muted-foreground">No meetings yet. Upload one to get started.</p>
        ) : (
          meetings.map((meeting) => (
            <div key={meeting.id} className="border border-border rounded-lg p-4">
              <h2 className="font-semibold">{meeting.title}</h2>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
