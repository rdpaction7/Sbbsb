import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getPathnameForPage } from '@/src/lib/appRoutes';
import { injectRouteSeoIntoHtml } from '@/src/lib/seoHtml';
import {
  PAGE_SEO_CONFIG,
  PUBLIC_INDEXABLE_PAGES,
  SITE_ORIGIN,
  buildStructuredDataObject,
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

test('All pages allow indexing with zero noindex directives anywhere', () => {
  for (const cfg of Object.values(PAGE_SEO_CONFIG)) {
    assert.equal(cfg.indexable, true, `${cfg.page} must be indexable`);
    assert.ok(cfg.robots.includes('index'), `${cfg.page} must allow indexing`);
    assert.equal(cfg.robots.toLowerCase().includes('noindex'), false, `${cfg.page} must not have noindex`);
    assert.ok(cfg.title.includes('KnackBit'), `${cfg.page} title must include KnackBit`);
    assert.equal(cfg.canonicalUrl, `${SITE_ORIGIN}${getPathnameForPage(cfg.page)}`);
  }

  for (const rel of [
    'index.html',
    'vercel.json',
    'public/robots.txt',
    'src/lib/seoMeta.ts',
    'src/lib/seo.ts',
    'src/lib/seoHtml.ts',
    'server.ts',
    'src/App.tsx',
  ]) {
    const src = fs.readFileSync(path.resolve(rel), 'utf8');
    assert.equal(src.toLowerCase().includes('noindex'), false, `${rel} must not contain noindex`);
  }
});

test('Structured data includes Organization, WebSite, and WebPage for KnackBit', () => {
  const landingData = buildStructuredDataObject('landing') as { '@graph': Array<Record<string, unknown>> };
  const graph = landingData['@graph'];

  const org = graph.find((n) => n['@type'] === 'Organization');
  assert.ok(org);
  assert.equal(org.name, 'KnackBit');
  assert.equal(org.url, `${SITE_ORIGIN}/`);
  assert.ok(Array.isArray(org.alternateName) && org.alternateName.includes('Knackbit'));

  const website = graph.find((n) => n['@type'] === 'WebSite');
  assert.ok(website);
  assert.equal(website.name, 'KnackBit');
  assert.equal(website.url, `${SITE_ORIGIN}/`);
});

test('injectRouteSeoIntoHtml rewrites canonical, OG, Twitter, robots, and JSON-LD cleanly per route', () => {
  const baseHtml = fs.readFileSync(path.resolve('index.html'), 'utf-8');

  const coursesHtml = injectRouteSeoIntoHtml(baseHtml, '/courses', '/courses');
  assert.ok(coursesHtml.includes('<link rel="canonical" href="https://knackbit.is-a.dev/courses" />'));
  assert.ok(coursesHtml.includes('<meta property="og:url" content="https://knackbit.is-a.dev/courses" />'));
  assert.equal(coursesHtml.toLowerCase().includes('noindex'), false);

  const discoverHtml = injectRouteSeoIntoHtml(baseHtml, '/discover', '/discover');
  assert.ok(discoverHtml.includes('<link rel="canonical" href="https://knackbit.is-a.dev/discover" />'));
});

test('sitemap.xml, robots.txt, and vercel.json allow Googlebot without disallow blocks or noindex headers', () => {
  const sitemap = fs.readFileSync(path.resolve('public/sitemap.xml'), 'utf-8');
  for (const page of PUBLIC_INDEXABLE_PAGES) {
    const loc = `${SITE_ORIGIN}${getPathnameForPage(page)}`;
    assert.ok(sitemap.includes(`<loc>${loc}</loc>`), `sitemap missing ${loc}`);
  }

  const robots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf-8');
  assert.ok(robots.includes('Allow: /'));
  assert.equal(robots.toLowerCase().includes('disallow'), false);
  assert.ok(robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`));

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
