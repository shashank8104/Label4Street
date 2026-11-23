import type { Metadata } from 'next';
import './globals.css';
import { AnnouncementStrip, Header, Footer } from '@/components/Navigation';
import { getStoreSettings } from '@/lib/store';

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
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-bgWarm text-textDark antialiased selection:bg-accentOlive/20">
        <AnnouncementStrip message={settings.ANNOUNCEMENT || 'STUDIO NOW OPEN IN KANPUR • OFFLINE TRY-ONS AVAILABLE'} />
        <Header whatsappNumber={settings.WHATSAPP_NUMBER} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
