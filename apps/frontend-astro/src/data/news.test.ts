import { describe, expect, it } from 'vitest';
import {
  contentUpdated,
  editorialRecords,
  newsRecords,
  personRecords,
  productRecords,
  recordDate,
  sourceCount,
} from './news';
import { siteUrl } from '../lib/site-paths';
import { GET } from '../pages/rss.xml';

describe('source-backed publication', () => {
  it('keeps stable curated identifiers and every existing source reachable', () => {
    const ids = editorialRecords.map((record) => record.id);
    expect(new Set(ids).size).toBe(editorialRecords.length);
    for (const legacyId of [
      'lighthouse-loopforge-quickstart',
      'lighthouse-cross-border-ai',
      'enterprise-cloud-architecture',
      'token-and-daa',
      'tencent-cloud-lecturer',
      'lighthouse-speaker-profile',
    ]) {
      expect(ids).toContain(legacyId);
    }
    for (const record of editorialRecords) {
      expect(record.id).toMatch(/^[a-z0-9-]+$/);
      expect(record.paragraphs?.length).toBeGreaterThan(0);
      expect(record.highlights?.length).toBeGreaterThan(0);
      expect(record.context).toBeTruthy();
      expect(new URL(record.url).protocol).toBe('https:');
    }
    expect(personRecords.length).toBeGreaterThanOrEqual(5);
    expect(sourceCount).toBe(
      new Set(newsRecords.map((record) => record.url)).size,
    );
  });
  it('never turns a product observation into a publication date or person article', () => {
    for (const record of productRecords) {
      expect(record.publishedAt).toBeUndefined();
      expect(record.paragraphs).toBeUndefined();
      expect(record.personFeatured).toBeFalsy();
      expect(recordDate(record)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it('orders the feed by source date while freshness includes later source reviews', () => {
    const dates = newsRecords.map((record) => recordDate(record)!);
    expect(dates).toEqual([...dates].sort().reverse());
    const reviewedDates = newsRecords.flatMap((record) =>
      [record.publishedAt, record.observedAt].filter(
        (date): date is string => !!date,
      ),
    );
    expect(contentUpdated).toBe([...reviewedDates].sort().at(-1));
  });
  it('keeps production canonicals independent from the dev navigation prefix', () => {
    expect(siteUrl('/news/token-and-daa/')).toBe(
      'https://yuanbo.online/retire/news/token-and-daa/',
    );
    expect(siteUrl('/bofans/')).toBe('https://yuanbo.online/retire/bofans/');
  });
  it('escapes feed URLs and omits dates for undated sources', async () => {
    const response = GET();
    const rss = await response.text();
    expect(response.headers.get('content-type')).toContain(
      'application/rss+xml',
    );
    expect(rss.match(/<item>/g)?.length).toBe(newsRecords.length);
    expect(rss.match(/<pubDate>/g)?.length).toBe(
      newsRecords.filter((record) => record.publishedAt).length,
    );
    expect(rss).toContain('initial=Y&amp;page=1');
    expect(rss).toContain('核对于：');
    expect(rss).not.toContain('http://localhost');
  });
});
