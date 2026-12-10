import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Montserrat } from 'next/font/google';
import './globals.css';
import { AnnouncementStrip, Header, Footer } from '@/components/Navigation';
import { NavigationProgress } from '@/components/NavigationProgress';
import { GoogleAnalytics } from '@/components/GoogleAnalytics';
import { getStoreSettings } from '@/lib/store';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Label4Street | Streetwear. Branded. Better Priced.',
  description:
    'Offline-first fashion discovery studio in Kanpur, Uttar Pradesh. Curated streetwear, authentic branded finds, relaxed fits, and unexpected prices. Discover online, try on in-store.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getStoreSettings();

  return (
    <html lang="en" className={montserrat.variable}>
      <body className="min-h-screen flex flex-col bg-bgWarm text-textDark font-sans antialiased selection:bg-accentOlive/25">
        <Suspense fallback={null}>
          <NavigationProgress />
          <GoogleAnalytics />
        </Suspense>
        <AnnouncementStrip message={settings.ANNOUNCEMENT || 'STUDIO NOW OPEN IN KANPUR • OFFLINE TRY-ONS AVAILABLE'} />
        <Header settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
