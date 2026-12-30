export default function Loading() {
  return (
    <main className="max-w-6xl mx-auto px-4 mt-4" role="status">
      <span className="sr-only">Loading...</span>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 animate-pulse" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-60 rounded-2xl bg-purple-100" />
        ))}
      </div>
    </main>
  );
}
