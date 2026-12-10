export default function AdminLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-pulse">
      <div className="flex items-center justify-between pb-6 border-b border-borderSoft">
        <div className="space-y-2">
          <div className="h-3 w-28 bg-surfaceStone" />
          <div className="h-8 w-64 bg-surfaceStone" />
        </div>
        <div className="h-9 w-40 bg-surfaceStone" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-28 bg-white border border-borderSoft p-5" />
        ))}
      </div>

      <div className="h-72 bg-white border border-borderSoft" />
    </div>
  );
}
