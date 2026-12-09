export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="p-8 text-center text-text-muted">
      <span className="inline-block h-8 w-8 animate-pulse rounded-full bg-primary/20 align-middle" />
      <p className="mt-3 text-sm">{label}</p>
    </div>
  );
}
