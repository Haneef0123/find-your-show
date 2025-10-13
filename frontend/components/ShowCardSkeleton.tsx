export default function ShowCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
      <div className="aspect-[2/3] bg-gradient-to-br from-gray-200 via-gray-300 to-gray-200 animate-pulse" />
      <div className="p-5">
        <div className="h-7 bg-gray-200 rounded-xl animate-pulse mb-3 w-5/6" />
        <div className="space-y-2 mb-4">
          <div className="h-5 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-5 bg-gray-200 rounded-lg animate-pulse w-4/5" />
        </div>
        <div className="flex items-center justify-between">
          <div className="h-8 w-20 bg-gray-200 rounded-full animate-pulse" />
          <div className="h-5 w-5 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}
