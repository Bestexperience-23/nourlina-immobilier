export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://nourlina-immobilier.com'
).replace(/\/$/, '');

export const isPreviewDeployment = process.env.VERCEL_ENV === 'preview';

/**
 * Convert a relative path (e.g. "/properties/villa/photo-1.jpeg") into an absolute URL.
 */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}
