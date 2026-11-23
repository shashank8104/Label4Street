import Link from 'next/link';

export function AnnouncementStrip({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="bg-textDark text-bgWarm py-2 px-4 text-center text-xs tracking-widest uppercase font-medium">
      {message}
    </div>
  );
}

export function Header({ whatsappNumber }: { whatsappNumber: string }) {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
  return (
    <header className="sticky top-0 z-50 bg-bgWarm/95 backdrop-blur-md border-b border-borderSoft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-display font-extrabold text-2xl tracking-tighter text-textDark group-hover:opacity-80 transition">
            LABEL4STREET
          </span>
          <span className="text-[10px] uppercase tracking-widest bg-accentOlive/20 text-accentOlive px-2 py-0.5 rounded font-mono font-semibold">
            Studio
          </span>
        </Link>

        {/* Navigation Categories */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium tracking-wide">
          <Link href="/shop" className="hover:text-accentOlive transition py-1">
            Shop All
          </Link>
          <Link href="/shop/t-shirts" className="hover:text-accentOlive transition py-1">
            T-Shirts
          </Link>
          <Link href="/shop/hoodies" className="hover:text-accentOlive transition py-1">
            Hoodies
          </Link>
          <Link href="/shop/joggers" className="hover:text-accentOlive transition py-1">
            Joggers
          </Link>
          <Link href="/shop?brand=branded" className="hover:text-accentOlive transition py-1 text-accentOlive font-semibold">
            Branded Finds
          </Link>
          <Link href="/about" className="hover:text-accentOlive transition py-1 text-greySecondary">
            About
          </Link>
          <Link href="/visit" className="hover:text-accentOlive transition py-1 text-greySecondary">
            Visit Studio
          </Link>
        </nav>

        {/* Header Action: WhatsApp shortcut & Store Visit */}
        <div className="flex items-center space-x-4">
          <Link
            href={`https://wa.me/${cleanNumber}?text=${encodeURIComponent("Hi Label4Street, I'd like to ask about product availability.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs uppercase tracking-wider font-semibold border border-textDark/20 hover:border-textDark px-3.5 py-2 rounded-none transition flex items-center gap-1.5"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            WhatsApp
          </Link>
          <Link
            href="/visit"
            className="hidden sm:inline-block bg-textDark text-bgWarm hover:bg-black text-xs uppercase tracking-widest font-semibold px-4 py-2.5 transition"
          >
            Visit Studio
          </Link>
        </div>
      </div>
    </header>
  );
}

export function Footer({ settings }: { settings: Record<string, string> }) {
  return (
    <footer className="bg-textDark text-bgWarm mt-28 border-t border-textDark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-4">
          <h3 className="font-display font-extrabold text-2xl tracking-tighter">LABEL4STREET</h3>
          <p className="text-sm text-stone-400 leading-relaxed">
            Curated branded fashion and statement streetwear at attractive offline prices. Discover online, try on at our studio.
          </p>
          <div className="pt-2 text-xs text-stone-400">
            Kanpur, Uttar Pradesh, India
          </div>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest font-mono text-accentOlive mb-4">Explore</h4>
          <ul className="space-y-2.5 text-sm text-stone-300">
            <li><Link href="/shop" className="hover:text-white transition">Full Catalogue</Link></li>
            <li><Link href="/shop/t-shirts" className="hover:text-white transition">T-Shirts</Link></li>
            <li><Link href="/shop/hoodies" className="hover:text-white transition">Hoodies</Link></li>
            <li><Link href="/shop/joggers" className="hover:text-white transition">Joggers</Link></li>
            <li><Link href="/shop?brand=branded" className="hover:text-white transition">Verified Branded Finds</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest font-mono text-accentOlive mb-4">Visit Studio</h4>
          <p className="text-sm text-stone-300 mb-2 leading-relaxed">{settings.STORE_ADDRESS}</p>
          <p className="text-xs text-stone-400 mb-4">{settings.STORE_HOURS}</p>
          <Link
            href={settings.MAP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs uppercase tracking-widest text-accentOlive hover:text-white underline underline-offset-4"
          >
            Get Directions in Maps &rarr;
          </Link>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest font-mono text-accentOlive mb-4">Brand & Care</h4>
          <ul className="space-y-2.5 text-sm text-stone-300">
            <li><Link href="/about" className="hover:text-white transition">About Label4Street</Link></li>
            <li><Link href="/faq" className="hover:text-white transition">Frequently Asked Questions</Link></li>
            <li><Link href="/privacy" className="hover:text-white transition">Privacy Notice</Link></li>
            <li><Link href="/terms" className="hover:text-white transition">Terms of Service</Link></li>
            <li><Link href="/returns" className="hover:text-white transition">Store Policy & Exchanges</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-4">
        <div>&copy; {new Date().getFullYear()} Label4Street. Offline-First Fashion Studio. All rights reserved.</div>
        <div className="font-mono text-[11px] text-stone-600">
          Streetwear. Branded. Better Priced.
        </div>
      </div>
    </footer>
  );
}
