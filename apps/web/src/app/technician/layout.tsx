import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Technician Portal',
  description: 'View and update assigned field tasks.',
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
