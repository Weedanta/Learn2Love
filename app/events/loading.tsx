export default function EventsLoading() {
  return (
    <main className="mx-auto max-w-6xl px-6 pb-16 pt-10 sm:pb-20" role="status" aria-label="Loading events">
      <div className="h-4 w-36 rounded bg-[var(--line)]/20 animate-pulse" />
      
      <div className="mb-2 mt-6 h-3 w-20 rounded bg-[var(--line)]/20 animate-pulse" />
      <div className="mb-10 h-10 w-48 rounded-lg bg-[var(--line)]/20 animate-pulse" />

      <div className="flex flex-wrap justify-center gap-6 sm:justify-start">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="w-[280px] shrink-0 sm:w-[320px] rounded-3xl border border-[var(--line)] bg-white p-3 shadow-[0_10px_30px_rgba(70,18,44,0.08)]"
          >
            <div className="aspect-[4/3] w-full rounded-2xl bg-[var(--line)]/15 animate-pulse" />
            <div className="mt-4 flex flex-col gap-3 px-1">
              <div className="h-5 w-3/4 rounded bg-[var(--line)]/20 animate-pulse" />
              <div className="flex flex-col gap-2">
                <div className="h-4 w-1/2 rounded bg-[var(--line)]/15 animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-[var(--line)]/15 animate-pulse" />
              </div>
              <div className="mt-2 h-10 w-full rounded-full bg-[var(--line)]/20 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
