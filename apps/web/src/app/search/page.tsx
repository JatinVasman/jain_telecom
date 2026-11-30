import { redirect } from 'next/navigation';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; search?: string }>;
}) {
  const { q, search } = await searchParams;
  const query = q || search || '';
  if (query) {
    redirect(`/categories?q=${encodeURIComponent(query)}`);
  }
  redirect('/categories');
}
