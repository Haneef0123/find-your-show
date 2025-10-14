export default function ShowCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="aspect-[2/3] bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse" />
      <div className="p-5">
        <div className="h-6 bg-gray-200 rounded animate-pulse mb-2" />
        <div className="space-y-2 mb-3">
          <div className="h-4 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
        </div>
        <div className="h-7 w-20 bg-gray-200 rounded-full animate-pulse" />
      </div>
    </div>
  );
}
