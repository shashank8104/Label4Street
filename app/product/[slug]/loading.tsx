export default function ProductDetailLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 animate-pulse">
      <div className="h-4 w-64 bg-surfaceStone" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/5] w-full bg-surfaceStone border border-borderSoft" />
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-16 aspect-[4/5] bg-surfaceStone border border-borderSoft" />
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="h-3 w-24 bg-surfaceStone" />
            <div className="h-8 w-3/4 bg-surfaceStone" />
            <div className="h-7 w-28 bg-surfaceStone" />
          </div>
          <div className="h-24 w-full bg-surfaceStone" />
          <div className="h-64 w-full bg-white border border-borderSoft" />
        </div>
      </div>
    </div>
  );
}
