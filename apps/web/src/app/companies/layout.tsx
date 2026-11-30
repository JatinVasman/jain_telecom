import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Manufacturers & Brands',
  description: 'Directory of manufacturers and brands across surveillance, networking, power, solar and telephony.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
