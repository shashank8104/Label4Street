export default function ReturnsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-accentOlive">In-Store Policy</span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-textDark mt-1">
          Store Policy & Exchanges
        </h1>
      </div>

      <div className="prose prose-stone text-sm leading-relaxed space-y-4 text-stone-700">
        <p>
          Because Label4Street operates on an offline studio model where you can try all garments before purchasing:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Studio Fittings:</strong> We strongly encourage trying on all items in our studio to ensure the ideal sizing, fit, and aesthetic before completing payment.</li>
          <li><strong>In-Store Exchanges:</strong> If an item requires a size exchange after purchase, please present your store purchase slip and original tags within 7 days of in-store purchase.</li>
          <li><strong>Condition:</strong> Garments must be unworn, unwashed, and in original condition with all brand tags intact.</li>
        </ul>
      </div>
    </div>
  );
}
