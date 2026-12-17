export default function Loading() {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="h-8 w-56 animate-pulse rounded-lg bg-beige" />
      <div className="mt-4 h-4 w-80 max-w-full animate-pulse rounded bg-beige/80" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-72 animate-pulse rounded-2xl border border-beige-border bg-beige/60"
          />
        ))}
      </div>
    </div>
  );
}
