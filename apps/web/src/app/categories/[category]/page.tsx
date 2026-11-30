import { redirect } from 'next/navigation';
import { CATEGORY_ALIASES } from '../../../lib/brand-data';

interface CategoryPageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CategoryDetailPage({ params, searchParams }: CategoryPageProps) {
  const { category } = await params;
  const query = await searchParams;
  const rawCat = (category || '').toLowerCase();
  const canonicalCat = CATEGORY_ALIASES[rawCat] || rawCat;

  const urlParams = new URLSearchParams();
  urlParams.set('category', canonicalCat);

  if (query) {
    Object.entries(query).forEach(([key, val]) => {
      if (key !== 'category' && key !== 'cat') {
        if (Array.isArray(val)) {
          val.forEach((v) => {
            if (v) urlParams.append(key, v);
          });
        } else if (val) {
          urlParams.set(key, val);
        }
      }
    });
  }

  redirect(`/categories?${urlParams.toString()}`);
}
