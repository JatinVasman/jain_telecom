import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Check Your Inbox',
  description: 'Verify your email to activate your account.',
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
