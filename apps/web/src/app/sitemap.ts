import type { MetadataRoute } from 'next';
import { envConfig } from '../lib/config';
import { HERO_CATEGORIES, JOB_LISTINGS } from '../lib/mock-data';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/categories', '/companies', '/about', '/contact', '/careers', '/faq', '/terms', '/privacy'];
  return [
    ...pages.map((path) => ({
      url: `${envConfig.siteUrl}${path}`,
      changeFrequency: 'weekly' as const,
      priority: path === '' ? 1 : 0.7,
    })),
    ...HERO_CATEGORIES.map((category) => ({
      url: `${envConfig.siteUrl}/categories?category=${category.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...JOB_LISTINGS.map((job) => ({
      url: `${envConfig.siteUrl}/jobs/${job.id}`,
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    })),
  ];
}
