import Image from 'next/image';
import { getStoreSettings } from '@/lib/store';
import { TrackedLink } from '@/components/TrackedLink';

export default async function VisitPage() {
  const settings = await getStoreSettings();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-mono uppercase tracking-widest text-accentOlive">Physical Studio</span>
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight text-textDark">
          Visit Label4Street Studio
        </h1>
        <p className="text-base text-greySecondary leading-relaxed">
          Label4Street is an offline-first fashion discovery boutique based in Kanpur, Uttar Pradesh. Browse the online catalogue, pick your favourite fits, and visit our studio for try-ons and in-store purchase.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Studio Info Card */}
        <div className="bg-white border border-borderSoft p-8 space-y-8">
          <div>
            <h3 className="text-xs font-mono uppercase tracking-widest text-accentOlive mb-2">Location</h3>
            <p className="font-display font-bold text-xl text-textDark leading-snug">
              {settings.STORE_ADDRESS}
            </p>
            <p className="text-xs text-greySecondary mt-1">Kanpur, Uttar Pradesh, India</p>
          </div>

          <div className="pt-4 border-t border-borderSoft">
            <h3 className="text-xs font-mono uppercase tracking-widest text-accentOlive mb-2">Studio Hours</h3>
            <p className="font-medium text-textDark">{settings.STORE_HOURS}</p>
            <p className="text-xs text-greySecondary mt-1">Open 7 days a week. Appointments & walk-ins welcome.</p>
          </div>

          <div className="pt-4 border-t border-borderSoft">
            <h3 className="text-xs font-mono uppercase tracking-widest text-accentOlive mb-2">Direct Contact</h3>
            <p className="font-mono text-sm text-textDark">WhatsApp: {settings.WHATSAPP_NUMBER}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <TrackedLink
                href={settings.MAP_LINK}
                eventType="location_click"
                location="visit_page_maps"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-textDark text-bgWarm hover:bg-black px-6 py-3 text-xs font-mono uppercase tracking-widest font-bold transition"
              >
                Open in Google Maps &rarr;
              </TrackedLink>
              <TrackedLink
                href={`https://wa.me/${settings.WHATSAPP_NUMBER.replace(/[^0-9]/g, '')}`}
                eventType="whatsapp_click"
                location="visit_page_whatsapp"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-borderSoft hover:border-textDark px-6 py-3 text-xs font-mono uppercase tracking-widest font-semibold transition"
              >
                Chat on WhatsApp
              </TrackedLink>
            </div>
          </div>
        </div>

        {/* Studio Ambience Photo */}
        <div className="relative aspect-[4/3] w-full bg-surfaceStone border border-borderSoft overflow-hidden">
          <Image
            src="/images/studio-interior.jpg"
            alt="Label4Street Boutique Display"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
