import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Partner Portal',
  description: 'Track referrals and commissions.',
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
