import type { AppPage } from '../components/layout/TopNav.tsx';
import {
  LANDING_FAQS,
  SITE_ORIGIN,
  buildStructuredDataJson,
  getSeoForPath,
} from './seoMeta.ts';

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildRouteNoscriptHtml(page: AppPage, title: string, description: string): string {
  const navLinks = `<nav aria-label="KnackBit public pages">
          <a href="${SITE_ORIGIN}/">Home</a> ·
          <a href="${SITE_ORIGIN}/courses">Courses</a> ·
          <a href="${SITE_ORIGIN}/discover">Discover Skills</a> ·
          <a href="${SITE_ORIGIN}/privacy">Privacy Policy</a> ·
          <a href="${SITE_ORIGIN}/terms">Terms of Service</a>
        </nav>`;

  let heading = 'KnackBit — Trade Skills, Courses &amp; Learn Together';
  let extra = '';

  if (page === 'courses') {
    heading = 'KnackBit Course Marketplace — Free &amp; SkillCoin Classes';
    extra =
      '<p>Browse 100+ free open courses and creator-published classes in Design &amp; Typography, Software Architecture, Ceramics &amp; Studio Craft, Audio &amp; Music Production, and Languages &amp; Writing.</p>';
  } else if (page === 'discover') {
    heading = 'Discover Skills &amp; Mentors on KnackBit';
    extra =
      '<p>Connect with mentors and peers to trade skills one-on-one for free without platform fees.</p>';
  } else if (page === 'privacy') {
    heading = 'KnackBit Privacy Policy';
  } else if (page === 'terms') {
    heading = 'KnackBit Terms of Service';
  } else if (page === 'landing') {
    extra = `<section>
          <h2>Frequently Asked Questions</h2>
          ${LANDING_FAQS.map(
            (faq) =>
              `<h3>${escapeHtmlText(faq.question)}</h3><p>${escapeHtmlText(faq.answer)}</p>`
          ).join('')}
        </section>`;
  }

  return `<noscript>
      <main style="max-width:720px;margin:40px auto;padding:20px;font-family:sans-serif;color:#231B15;">
        <h1>${heading}</h1>
        <p>${escapeHtmlText(description || title)}</p>
        ${extra}
        ${navLinks}
      </main>
    </noscript>`;
}

export function injectRouteSeoIntoHtml(html: string, reqPath: string, reqUrl = reqPath): string {
  const search = reqUrl.includes('?') ? reqUrl.slice(reqUrl.indexOf('?')) : '';
  const seo = getSeoForPath(reqPath, search);
  const ldJson = buildStructuredDataJson(seo.page);

  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(seo.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${escapeHtmlAttr(seo.ogType)}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`
    )
    .replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`
    )
    .replace(
      /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`
    )
    .replace(
      /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`
    )
    .replace(
      /<script id="knackbit-ld-json" type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="knackbit-ld-json" type="application/ld+json">${ldJson}</script>`
    );

  if (seo.indexable) {
    if (/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i.test(out)) {
      out = out.replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`
      );
    } else {
      out = out.replace(
        /<\/head>/i,
        `    <link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />\n  </head>`
      );
    }
    out = out.replace(
      /<noscript>[\s\S]*?<\/noscript>/i,
      buildRouteNoscriptHtml(seo.page, seo.title, seo.description)
    );
  } else {
    out = out.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>\s*/i, '');
  }

  return out;
}
