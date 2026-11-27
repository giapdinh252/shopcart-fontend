export function OrdersSkeleton() {
  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-6 space-y-6 animate-pulse">
        <div className="h-3 bg-gray-200 rounded w-40" />
        <div className="h-6 bg-gray-200 rounded w-56" />
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white border rounded-3xl p-5 space-y-3">
              <div className="flex justify-between">
                <div className="h-4 bg-gray-200 rounded w-32" />
                <div className="h-5 bg-gray-200 rounded-full w-24" />
              </div>
              <div className="h-3 bg-gray-100 rounded w-48" />
              <div className="h-5 bg-gray-100 rounded w-28" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
