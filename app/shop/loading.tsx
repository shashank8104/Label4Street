export default function ShopLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
      <div className="space-y-2">
        <div className="h-3 w-28 bg-surfaceStone" />
        <div className="h-9 w-64 bg-surfaceStone" />
        <div className="h-4 w-80 bg-surfaceStone" />
      </div>

      <div className="h-12 w-full bg-white border border-borderSoft" />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="border border-borderSoft bg-bgWarm">
            <div className="aspect-[4/5] w-full bg-surfaceStone" />
            <div className="p-4 space-y-2">
              <div className="h-3 w-20 bg-surfaceStone" />
              <div className="h-4 w-full bg-surfaceStone" />
              <div className="h-4 w-16 bg-surfaceStone pt-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
