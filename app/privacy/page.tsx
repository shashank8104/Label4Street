export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-accentOlive">Legal Notice</span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-textDark mt-1">
          Privacy Policy
        </h1>
        <p className="text-xs font-mono text-greySecondary mt-1">Effective Date: November 2026</p>
      </div>

      <div className="prose prose-stone text-sm leading-relaxed space-y-4 text-stone-700">
        <p>
          Label4Street respects your privacy. We collect personal information (such as your name and mobile number) strictly when you voluntarily submit a Try-On enquiry or communicate with our store via WhatsApp.
        </p>
        <h3 className="font-display font-bold text-base text-textDark">Information Usage</h3>
        <p>
          Your contact information is used solely by authorized studio staff to coordinate visit details, answer sizing queries, and confirm product availability. We do not sell, rent, or trade customer contact details to third parties.
        </p>
        <h3 className="font-display font-bold text-base text-textDark">Marketing Communication</h3>
        <p>
          You will only receive promotional messages regarding new streetwear drops or restocks if you explicitly opted in via the separate marketing checkbox on our enquiry form.
        </p>
      </div>
    </div>
  );
}
