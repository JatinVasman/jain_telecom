import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="status-page">
      <p className="status-page-code">404</p>
      <h1>We couldn&apos;t find that page</h1>
      <p>The page may have moved, or the link might be incorrect.</p>
      <div className="status-page-actions">
        <Link href="/" className="btn btn-primary">
          Go to homepage
        </Link>
        <Link href="/categories" className="btn btn-outline">
          Browse categories
        </Link>
      </div>
    </div>
  );
}
