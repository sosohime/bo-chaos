import { SITE_ORIGIN, siteUrl } from '../lib/site-paths';
import { contentUpdated, editorialRecords } from '../data/news';

const publicUrls: { url: string; lastModified?: string }[] = [
  { url: `${SITE_ORIGIN}/`, lastModified: contentUpdated },
  { url: siteUrl('/2027/'), lastModified: '2026-12-31' },
  { url: siteUrl('/bo/'), lastModified: contentUpdated },
  { url: siteUrl('/bofans/'), lastModified: contentUpdated },
  { url: siteUrl('/yuanbo/'), lastModified: contentUpdated },
  { url: siteUrl('/bo/yuanbo-game/') },
  { url: siteUrl('/bo/codex-pet/'), lastModified: contentUpdated },
  { url: siteUrl('/bo/boge-skill/'), lastModified: contentUpdated },
  { url: siteUrl('/fans/'), lastModified: contentUpdated },
  { url: siteUrl('/reckful/') },
  ...editorialRecords.map((record) => ({
    url: siteUrl(`/news/${record.id}/`),
    lastModified: record.observedAt ?? record.publishedAt ?? '2026-09-05',
  })),
];

export function GET() {
  const urls = publicUrls
    .map(
      ({ url, lastModified }) =>
        `<url><loc>${url}</loc>${lastModified ? `<lastmod>${lastModified}</lastmod>` : ''}</url>`,
    )
    .join('');
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>' +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
