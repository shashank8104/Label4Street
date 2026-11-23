export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-accentOlive">Store Terms</span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-textDark mt-1">
          Terms & Conditions
        </h1>
      </div>

      <div className="prose prose-stone text-sm leading-relaxed space-y-4 text-stone-700">
        <p>
          Welcome to the Label4Street digital discovery catalogue. By accessing our website, you agree to these terms:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Digital Catalogue Only:</strong> This website is an informational catalogue and not an online e-commerce shop. Online payment, shopping carts, and automated order placements are not supported.</li>
          <li><strong>Indicative Stock:</strong> Product availability displayed on this website is indicative and subject to change due to offline in-store purchases. A submitted try-on enquiry does not guarantee a stock reservation.</li>
          <li><strong>In-Store Purchase:</strong> All transactions and sales are conducted and finalized in person at our physical showroom in Kanpur.</li>
        </ul>
      </div>
    </div>
  );
}
