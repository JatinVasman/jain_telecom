import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Tell us what equipment you need and our team will get back to you.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
