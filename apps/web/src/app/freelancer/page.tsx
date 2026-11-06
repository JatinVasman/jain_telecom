'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function FreelancerRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/technician');
  }, [router]);

  return (
    <div style={{ display: 'flex', minHeight: '60vh', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#64748b' }}>Redirecting to Field Technician console...</p>
    </div>
  );
}
