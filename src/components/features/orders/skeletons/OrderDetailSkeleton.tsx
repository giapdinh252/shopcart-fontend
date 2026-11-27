export function OrderDetailSkeleton() {
  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-6 space-y-6 animate-pulse">
        <div className="h-3 bg-gray-200 rounded w-52" />
        <div className="bg-white border rounded-3xl p-6 space-y-2">
          <div className="h-5 bg-gray-200 rounded w-40" />
          <div className="h-3 bg-gray-100 rounded w-48" />
        </div>
        <div className="bg-white border rounded-3xl p-6 space-y-3">
          <div className="h-4 bg-gray-200 rounded w-28" />
          <div className="h-10 bg-gray-100 rounded" />
          <div className="h-10 bg-gray-100 rounded" />
        </div>
      </div>
    </div>
  );
}
