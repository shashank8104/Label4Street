export default function FAQPage() {
  const faqs = [
    {
      q: 'Can I purchase items online directly from this website?',
      a: 'No. Label4Street is an offline-first showroom. You can explore the live collection online, check availability, and request a try-on or message us on WhatsApp. Purchases are completed in-store at our studio in Kanpur.',
    },
    {
      q: 'Does submitting a "Request to Try" reserve the product or hold stock?',
      a: 'A Request to Try is an enquiry only. It is not an automated reservation, purchase, or stock hold. Once submitted, our team will contact you via WhatsApp or phone call to confirm product availability and coordinate your visit.',
    },
    {
      q: 'Are branded products authentic?',
      a: 'Yes. Only merchandise whose source and authenticity have been verified by our team is classified and displayed as authentic branded merchandise.',
    },
    {
      q: 'Where is the physical store located?',
      a: 'Our studio is located in Kanpur, Uttar Pradesh, India. You can view our address, opening hours, and open directions directly in Google Maps on our Visit page.',
    },
    {
      q: 'What sizes are generally stocked?',
      a: 'We stock sizes ranging from S to XXL depending on the specific product cut (regular, relaxed, or boxy oversized). Exact availability per size is shown on each product detail page.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-accentOlive">Help & Information</span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-textDark mt-1">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="divide-y divide-borderSoft">
        {faqs.map((faq, i) => (
          <div key={i} className="py-6 space-y-2">
            <h3 className="font-display font-bold text-base text-textDark">{faq.q}</h3>
            <p className="text-sm text-greySecondary leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
