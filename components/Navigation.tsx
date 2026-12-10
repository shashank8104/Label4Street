import Link from 'next/link';
import { WhatsAppConcierge } from '@/components/WhatsAppConcierge';
import { AnimatedBrandLogo } from '@/components/AnimatedBrandLogo';
import { MobileMenu } from '@/components/MobileMenu';
import { TrackedLink } from '@/components/TrackedLink';

export function AnnouncementStrip({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="bg-textDark text-bgWarm py-2.5 px-4 text-center text-[11px] tracking-[0.22em] uppercase font-medium border-b border-white/10">
      <span className="inline-flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-accentSand" />
        {message}
      </span>
    </div>
  );
}

export function Header({ settings }: { settings: Record<string, string> }) {
  return (
    <header className="sticky top-0 z-50 bg-[#0B0B0B]/95 backdrop-blur-md border-b border-white/10 text-bgWarm relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo (Exact 48px-tall artboard-scaled animation inside 80px bar) */}
        <AnimatedBrandLogo />

        {/* Desktop Navigation Categories */}
        <nav className="hidden lg:flex items-center space-x-5 xl:space-x-7 text-[12px] xl:text-[13px] font-medium tracking-[0.04em] whitespace-nowrap">
          <Link
            href="/shop"
            className="text-bgWarm/85 hover:text-bgWarm transition py-1 border-b border-transparent hover:border-accentOlive whitespace-nowrap"
          >
            Shop All
          </Link>
          <Link
            href="/shop/t-shirts"
            className="text-bgWarm/85 hover:text-bgWarm transition py-1 border-b border-transparent hover:border-accentOlive whitespace-nowrap"
          >
            T-Shirts
          </Link>
          <Link
            href="/shop/hoodies"
            className="text-bgWarm/85 hover:text-bgWarm transition py-1 border-b border-transparent hover:border-accentOlive whitespace-nowrap"
          >
            Hoodies
          </Link>
          <Link
            href="/shop/joggers"
            className="text-bgWarm/85 hover:text-bgWarm transition py-1 border-b border-transparent hover:border-accentOlive whitespace-nowrap"
          >
            Joggers
          </Link>
          <Link
            href="/shop?brand=branded"
            className="px-2.5 py-1 bg-accentOlive/20 text-bgWarm hover:bg-accentOlive hover:text-textDark transition text-[11px] uppercase tracking-[0.14em] font-semibold border border-accentOlive/40 whitespace-nowrap"
          >
            Branded Finds
          </Link>
          <Link
            href="/about"
            className="text-bgWarm/65 hover:text-bgWarm transition py-1 whitespace-nowrap"
          >
            About
          </Link>
        </nav>

        {/* Header Actions: WhatsApp Concierge, Store Visit & Mobile Menu */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <WhatsAppConcierge
            settings={settings}
            triggerClassName="text-[11px] uppercase tracking-[0.14em] font-semibold border border-white/25 hover:border-white bg-white/5 hover:bg-white/15 text-bgWarm px-3 sm:px-3.5 py-2 transition flex items-center gap-1.5"
          />
          <Link
            href="/visit"
            className="hidden sm:inline-block bg-bgWarm text-textDark hover:bg-accentSand hover:text-textDark text-[11px] uppercase tracking-[0.16em] font-semibold px-4 py-2.5 transition"
          >
            Visit Studio
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

export function Footer({ settings }: { settings: Record<string, string> }) {
  return (
    <footer className="bg-textDark text-bgWarm mt-24 border-t border-textDark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-4">
          <AnimatedBrandLogo animated={false} />
          <p className="text-sm text-bgWarm/70 leading-relaxed font-normal">
            Curated branded fashion and statement streetwear at better prices. Discover online, try on at our Kanpur studio.
          </p>
          <div className="pt-1 text-[11px] uppercase tracking-[0.18em] text-accentSand font-medium">
            Kanpur, Uttar Pradesh, India
          </div>
        </div>

        <div>
          <h4 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-accentSand mb-4">
            Explore
          </h4>
          <ul className="space-y-2.5 text-sm text-bgWarm/75">
            <li><Link href="/shop" className="hover:text-bgWarm transition">Full Catalogue</Link></li>
            <li><Link href="/shop/t-shirts" className="hover:text-bgWarm transition">T-Shirts</Link></li>
            <li><Link href="/shop/hoodies" className="hover:text-bgWarm transition">Hoodies</Link></li>
            <li><Link href="/shop/joggers" className="hover:text-bgWarm transition">Joggers</Link></li>
            <li><Link href="/shop?brand=branded" className="hover:text-accentSand text-accentOlive font-medium transition">Branded Finds</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-accentSand mb-4">
            Physical Studio
          </h4>
          <p className="text-sm text-bgWarm/75 mb-2 leading-relaxed">{settings.STORE_ADDRESS}</p>
          <p className="text-xs text-bgWarm/55 mb-4">{settings.STORE_HOURS}</p>
          <TrackedLink
            href={settings.MAP_LINK}
            eventType="location_click"
            location="footer_maps"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs uppercase tracking-[0.16em] text-accentOlive hover:text-bgWarm underline underline-offset-4 transition"
          >
            Get Directions in Maps &rarr;
          </TrackedLink>
        </div>

        <div>
          <h4 className="text-[11px] uppercase tracking-[0.2em] font-semibold text-accentSand mb-4">
            Brand &amp; Care
          </h4>
          <ul className="space-y-2.5 text-sm text-bgWarm/75">
            <li><Link href="/about" className="hover:text-bgWarm transition">About Label4Street</Link></li>
            <li><Link href="/faq" className="hover:text-bgWarm transition">Frequently Asked Questions</Link></li>
            <li><Link href="/privacy" className="hover:text-bgWarm transition">Privacy Notice</Link></li>
            <li><Link href="/terms" className="hover:text-bgWarm transition">Terms of Service</Link></li>
            <li><Link href="/returns" className="hover:text-bgWarm transition">Store Policy &amp; Exchanges</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-bgWarm/50 gap-4">
        <div>&copy; {new Date().getFullYear()} Label4Street Fashion Studio. All rights reserved.</div>
        <div className="text-[11px] uppercase tracking-[0.2em] text-accentOlive font-medium">
          Streetwear. Branded. Better Priced.
        </div>
      </div>
    </footer>
  );
}
