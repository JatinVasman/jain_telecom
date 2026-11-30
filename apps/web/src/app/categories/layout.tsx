import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Product Categories',
  description: 'Browse CCTV, networking, power backup, solar, EPABX, displays, server racks and more. Send an enquiry for rental or purchase.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
