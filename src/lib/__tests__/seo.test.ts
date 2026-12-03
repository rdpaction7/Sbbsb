import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getPathnameForPage } from '@/src/lib/appRoutes';
import { injectRouteSeoIntoHtml } from '@/src/lib/seoHtml';
import {
  LANDING_FAQS,
  PAGE_SEO_CONFIG,
  PRIVATE_NOINDEX_PATHS,
  PUBLIC_INDEXABLE_PAGES,
  SITE_ORIGIN,
  buildStructuredDataObject,
  getSeoForPath,
  isPrivateNoindexPath,
} from '@/src/lib/seoMeta';

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (err) {
    console.error(`FAIL  ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

test('All public indexable pages have optimal title/description lengths, KnackBit branding, and canonical URLs', () => {
  for (const page of PUBLIC_INDEXABLE_PAGES) {
    const cfg = PAGE_SEO_CONFIG[page];
    assert.equal(cfg.indexable, true, `${page} must be indexable`);
    assert.ok(cfg.robots.includes('index'), `${page} must allow indexing`);
    assert.equal(cfg.robots.includes('noindex'), false, `${page} must not have noindex`);
    assert.ok(cfg.title.includes('KnackBit'), `${page} title must include KnackBit`);
    assert.ok(
      cfg.title.length >= 30 && cfg.title.length <= 60,
      `${page} title length (${cfg.title.length}) should be 30–60 chars`
    );
    assert.ok(
      cfg.description.length >= 120 && cfg.description.length <= 160,
      `${page} description length (${cfg.description.length}) should be 120–160 chars`
    );
    assert.equal(cfg.canonicalUrl, `${SITE_ORIGIN}${getPathnameForPage(page)}`);
  }
});

test('Private routes and nativeGoogleAuth=1 are strictly noindex', () => {
  for (const privPath of PRIVATE_NOINDEX_PATHS) {
    assert.equal(isPrivateNoindexPath(privPath), true, `${privPath} must be private`);
    const seo = getSeoForPath(privPath);
    assert.equal(seo.indexable, false);
    assert.ok(seo.robots.includes('noindex'));
  }

  assert.equal(isPrivateNoindexPath('/', '?nativeGoogleAuth=1'), true);
  const nativeAuthSeo = getSeoForPath('/', '?nativeGoogleAuth=1');
  assert.equal(nativeAuthSeo.indexable, false);
  assert.ok(nativeAuthSeo.robots.includes('noindex'));
});

test('Structured data includes authentic Organization, WebSite, WebApplication, FAQPage, and Course ItemList without fabricated claims', () => {
  const landingData = buildStructuredDataObject('landing') as { '@graph': Array<Record<string, unknown>> };
  const graph = landingData['@graph'];

  const org = graph.find((n) => n['@type'] === 'Organization');
  assert.ok(org);
  assert.equal(org.name, 'KnackBit');
  assert.equal(org.url, `${SITE_ORIGIN}/`);
  assert.ok(Array.isArray(org.alternateName) && org.alternateName.includes('Knackbit'));
  assert.equal('address' in org, false);
  assert.equal('sameAs' in org, false);
  assert.equal('aggregateRating' in org, false);

  const website = graph.find((n) => n['@type'] === 'WebSite');
  assert.ok(website);
  assert.equal(website.name, 'KnackBit');
  assert.equal(website.url, `${SITE_ORIGIN}/`);

  const webapp = graph.find((n) => n['@type'] === 'WebApplication');
  assert.ok(webapp);
  assert.equal(webapp.applicationCategory, 'EducationalApplication');

  const faq = graph.find((n) => n['@type'] === 'FAQPage') as { mainEntity?: unknown[] } | undefined;
  assert.ok(faq);
  assert.equal(faq.mainEntity?.length, LANDING_FAQS.length);

  const coursesData = buildStructuredDataObject('courses') as { '@graph': Array<Record<string, unknown>> };
  const itemList = coursesData['@graph'].find((n) => n['@type'] === 'ItemList') as
    | { itemListElement?: unknown[] }
    | undefined;
  assert.ok(itemList && Array.isArray(itemList.itemListElement) && itemList.itemListElement.length >= 3);
});

test('injectRouteSeoIntoHtml rewrites canonical, OG, Twitter, robots, JSON-LD, and noscript per route', () => {
  const baseHtml = fs.readFileSync(path.resolve('index.html'), 'utf-8');

  const coursesHtml = injectRouteSeoIntoHtml(baseHtml, '/courses', '/courses');
  assert.ok(coursesHtml.includes('<link rel="canonical" href="https://knackbit.is-a.dev/courses" />'));
  assert.ok(coursesHtml.includes('<meta property="og:url" content="https://knackbit.is-a.dev/courses" />'));
  assert.ok(coursesHtml.includes('<meta name="twitter:url" content="https://knackbit.is-a.dev/courses" />'));
  assert.ok(coursesHtml.includes('Free &amp; SkillCoin Courses') || coursesHtml.includes('Course Catalog | KnackBit'));
  assert.ok(coursesHtml.includes('"@type":"ItemList"'));

  const discoverHtml = injectRouteSeoIntoHtml(baseHtml, '/discover', '/discover');
  assert.ok(discoverHtml.includes('<link rel="canonical" href="https://knackbit.is-a.dev/discover" />'));

  const adminHtml = injectRouteSeoIntoHtml(baseHtml, '/admin', '/admin');
  assert.ok(adminHtml.includes('noindex, nofollow, noarchive'));
  assert.equal(/<link\s+rel="canonical"/i.test(adminHtml), false);

  const nativeAuthHtml = injectRouteSeoIntoHtml(baseHtml, '/', '/?nativeGoogleAuth=1');
  assert.ok(nativeAuthHtml.includes('noindex, nofollow, noarchive'));
  assert.equal(/<link\s+rel="canonical"/i.test(nativeAuthHtml), false);
});

test('sitemap.xml, robots.txt, and vercel.json are valid and aligned with public indexable pages', () => {
  const sitemap = fs.readFileSync(path.resolve('public/sitemap.xml'), 'utf-8');
  for (const page of PUBLIC_INDEXABLE_PAGES) {
    const loc = `${SITE_ORIGIN}${getPathnameForPage(page)}`;
    assert.ok(sitemap.includes(`<loc>${loc}</loc>`), `sitemap missing ${loc}`);
  }
  assert.equal(sitemap.includes('/admin'), false);
  assert.equal(sitemap.includes('/profile'), false);

  const robots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf-8');
  assert.ok(robots.includes('User-agent: Googlebot'));
  assert.ok(robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`));
  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes('Disallow: /api/'));

  const vercel = JSON.parse(fs.readFileSync(path.resolve('vercel.json'), 'utf-8')) as {
    rewrites: Array<{ source: string; destination: string }>;
  };
  assert.ok(vercel.rewrites.some((r) => r.source === '/courses' && r.destination === '/courses.html'));
  assert.ok(vercel.rewrites.some((r) => r.source === '/discover' && r.destination === '/discover.html'));
  assert.ok(vercel.rewrites.some((r) => r.source === '/privacy' && r.destination === '/privacy.html'));
  assert.ok(vercel.rewrites.some((r) => r.source === '/terms' && r.destination === '/terms.html'));
});

if (process.exitCode === 1) {
  process.exit(1);
} else {
  console.log(`\nAll ${passed} SEO verification tests passed.`);
}
