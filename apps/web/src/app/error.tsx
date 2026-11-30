'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled UI error:', error);
  }, [error]);

  return (
    <div className="status-page" role="alert">
      <h1>Something went wrong</h1>
      <p>An unexpected error occurred. Please try again, or contact us if it keeps happening.</p>
      {error.digest && <p className="status-page-ref">Reference: {error.digest}</p>}
      <div className="status-page-actions">
        <button type="button" className="btn btn-primary" onClick={() => reset()}>
          Try again
        </button>
        <Link href="/contact" className="btn btn-outline">
          Contact us
        </Link>
      </div>
    </div>
  );
}
