import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create a Jain Solutions account to rent equipment, list products or become a partner.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
