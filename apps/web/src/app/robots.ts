import type { MetadataRoute } from 'next';
import { envConfig } from '../lib/config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/account',
        '/admin',
        '/applications',
        '/auth/',
        '/owner',
        '/partner',
        '/technician',
        '/rent/',
        '/reset-password',
        '/verify-email',
        '/verification-pending',
      ],
    },
    sitemap: `${envConfig.siteUrl}/sitemap.xml`,
  };
}
