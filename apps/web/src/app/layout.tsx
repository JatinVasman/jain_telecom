import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { AuthProvider } from '../context/auth-context';
import { envConfig } from '../lib/config';

const DESCRIPTION =
  'Jain Solutions: One stop for all your needs. CCTV, networking, power backup, solar, EPABX, displays and IT infrastructure for rent and purchase.';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0a4d97',
};

export const metadata: Metadata = {
  title: {
    template: '%s | Jain Solutions',
    default: 'Jain Solutions — One stop for all your needs',
  },
  description: DESCRIPTION,
  metadataBase: new URL(envConfig.siteUrl),
  openGraph: {
    type: 'website',
    siteName: 'Jain Solutions',
    title: 'Jain Solutions — One stop for all your needs',
    description: DESCRIPTION,
    images: ['/hero/jain-hero-equipment.webp'],
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AuthProvider>
          <Header />
          <main id="main-content" className="main-content" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
