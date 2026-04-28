"use client";

export function Navbar() {
  return (
    <nav className="border-b border-border bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Meeting Summarizer</h1>
        <div className="flex items-center gap-4">
          <input
            type="text"
            placeholder="Search meetings..."
            className="px-3 py-2 border border-input rounded-md text-sm"
          />
          <button className="px-3 py-2 rounded-md hover:bg-muted text-sm">
            Profile
          </button>
        </div>
      </div>
    </nav>
  );
}
