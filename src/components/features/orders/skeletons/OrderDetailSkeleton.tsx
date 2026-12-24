export function OrderDetailSkeleton({ embedded = false }: { embedded?: boolean }) {
  const content = (
    <div className="animate-pulse space-y-6" aria-hidden="true">
      <div className="h-3 w-52 rounded-control bg-surface-inset" />
      <div className="space-y-2 rounded-panel border border-line bg-surface p-5 sm:p-6">
        <div className="h-5 w-40 rounded-control bg-surface-inset" />
        <div className="h-3 w-48 rounded-control bg-surface-inset" />
      </div>
      <div className="space-y-3 rounded-panel border border-line bg-surface p-5 sm:p-6">
        <div className="h-4 w-28 rounded-control bg-surface-inset" />
        <div className="h-10 rounded-control bg-surface-inset" />
        <div className="h-10 rounded-control bg-surface-inset" />
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen w-full bg-surface-muted py-8">
      <div className="page-container [--page-max:56rem]">{content}</div>
    </div>
  );
}
