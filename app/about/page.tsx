export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-4">
        <span className="text-xs font-mono uppercase tracking-widest text-accentOlive">The Brand Story</span>
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight text-textDark">
          About Label4Street
        </h1>
        <p className="text-lg text-greySecondary font-light leading-relaxed">
          &ldquo;Streetwear. Branded. Better Priced.&rdquo;
        </p>
      </div>

      <div className="prose prose-stone text-sm leading-relaxed space-y-6 text-stone-700">
        <p>
          Label4Street is a fashion retail studio created around a simple conviction: premium casualwear, oversized cuts, and distinctive branded pieces should be discoverable without retail markups and checkout friction.
        </p>
        <p>
          We are not a traditional e-commerce brand. We are an <strong>offline-first digital boutique</strong>. Our digital catalogue is built to let you browse real in-stock pieces from your phone, check fabric weights and fits, and submit a try-on enquiry before stepping into our physical studio in Kanpur, Uttar Pradesh.
        </p>

        <h3 className="font-display font-bold text-xl text-textDark pt-4">Our Positioning & Values</h3>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Curated Authenticity:</strong> Verified branded finds and heavyweight everyday basics inspected for fabric quality, stitch durability, and modern boxy fits.</li>
          <li><strong>Try Before You Buy:</strong> No blind online checkout, no return courier hassles. Visit our showroom, feel the garments, check the fit in our studio mirrors, and take home what you love.</li>
          <li><strong>Fair & Transparent Pricing:</strong> When authentic brand MRP is verified, we display clear discounts. No fake sales or inflated price tags.</li>
        </ul>
      </div>
    </div>
  );
}
