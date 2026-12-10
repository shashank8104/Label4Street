export default function RootLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
      <div className="h-8 w-56 bg-surfaceStone" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/5] w-full bg-surfaceStone border border-borderSoft" />
            <div className="h-4 w-3/4 bg-surfaceStone" />
            <div className="h-4 w-1/3 bg-surfaceStone" />
          </div>
        ))}
      </div>
    </div>
  );
}
