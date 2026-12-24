export function OrdersSkeleton({ embedded = false }: { embedded?: boolean }) {
  const content = (
    <div className="animate-pulse space-y-6" aria-hidden="true">
      <div className="h-3 w-40 rounded-control bg-surface-inset" />
      <div className="h-6 w-56 rounded-control bg-surface-inset" />
      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-3 rounded-panel border border-line bg-surface p-5">
            <div className="flex justify-between">
              <div className="h-4 w-32 rounded-control bg-surface-inset" />
              <div className="h-5 w-24 rounded-pill bg-surface-inset" />
            </div>
            <div className="h-3 w-48 rounded-control bg-surface-inset" />
            <div className="h-5 w-28 rounded-control bg-surface-inset" />
          </div>
        ))}
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen w-full bg-surface-muted py-8">
      <div className="page-container [--page-max:64rem]">{content}</div>
    </div>
  );
}
