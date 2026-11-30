import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Product Owner Portal',
  description: 'Manage your listings and rental requests.',
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
