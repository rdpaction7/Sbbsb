import type { AppPage } from '../components/layout/TopNav.tsx';
import { getPageFromPathname, getPathnameForPage } from './appRoutes.ts';

export const SITE_ORIGIN = 'https://skillswap.is-a.dev';
export const SITE_NAME = 'SkillSwap';
export const OG_IMAGE_URL = `${SITE_ORIGIN}/assets/og-skillswap.jpg`;
export const LOGO_URL = `${SITE_ORIGIN}/assets/aistudio/IMG_20261119_191512_b466a815.jpg`;

export interface PageSeoMeta {
  page: AppPage;
  path: string;
  canonicalUrl: string;
  title: string;
  description: string;
  robots: string;
  indexable: boolean;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  breadcrumbName: string;
}

export const PUBLIC_INDEXABLE_PAGES: readonly AppPage[] = [
  'landing',
  'discover',
  'courses',
  'privacy',
  'terms',
];

export const PRIVATE_NOINDEX_PATHS: readonly string[] = [
  '/swaps',
  '/messages',
  '/wallet',
  '/profile',
  '/approvals',
  '/admin',
];

const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const NOINDEX_ROBOTS = 'noindex, nofollow, noarchive';

export const PAGE_SEO_CONFIG: Record<AppPage, PageSeoMeta> = {
  landing: {
    page: 'landing',
    path: '/',
    canonicalUrl: `${SITE_ORIGIN}/`,
    title: 'SkillSwap — Trade Skills, Courses & Learn Together',
    description:
      'Swap skills for free with peers, publish structured courses, earn SkillCoins, and collaborate in a calm community on SkillSwap.',
    robots: INDEX_ROBOTS,
    indexable: true,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'Creators and learners collaborating around a sunlit table in the SkillSwap studio',
    breadcrumbName: 'Home',
  },
  discover: {
    page: 'discover',
    path: '/discover',
    canonicalUrl: `${SITE_ORIGIN}/discover`,
    title: 'Discover Skills & Mentors | SkillSwap',
    description:
      'Browse community skill listings, connect with mentors, and propose free peer-to-peer skill swaps with zero fees on SkillSwap.',
    robots: INDEX_ROBOTS,
    indexable: true,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Discover directory of skills and peer mentors',
    breadcrumbName: 'Discover Skills',
  },
  courses: {
    page: 'courses',
    path: '/courses',
    canonicalUrl: `${SITE_ORIGIN}/courses`,
    title: 'Course Marketplace — Free & SkillCoin Classes | SkillSwap',
    description:
      'Explore free open courses and creator-published classes across design, software architecture, ceramics, and music on SkillSwap.',
    robots: INDEX_ROBOTS,
    indexable: true,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Course Marketplace featuring free and SkillCoin-priced classes',
    breadcrumbName: 'Courses',
  },
  privacy: {
    page: 'privacy',
    path: '/privacy',
    canonicalUrl: `${SITE_ORIGIN}/privacy`,
    title: 'Privacy Policy & Data Protection | SkillSwap',
    description:
      'Read how SkillSwap collects, uses, and protects your account, profile, swap, and course information on skillswap.is-a.dev.',
    robots: 'index, follow',
    indexable: true,
    ogType: 'article',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Privacy Policy',
    breadcrumbName: 'Privacy Policy',
  },
  terms: {
    page: 'terms',
    path: '/terms',
    canonicalUrl: `${SITE_ORIGIN}/terms`,
    title: 'Terms of Service & Community Rules | SkillSwap',
    description:
      'Review the SkillSwap Terms of Service covering free peer skill swaps, course publishing ownership, and SkillCoins rules.',
    robots: 'index, follow',
    indexable: true,
    ogType: 'article',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Terms of Service',
    breadcrumbName: 'Terms of Service',
  },
  swaps: {
    page: 'swaps',
    path: '/swaps',
    canonicalUrl: `${SITE_ORIGIN}/swaps`,
    title: 'My Skill Swaps | SkillSwap',
    description:
      'Manage your private incoming and outgoing peer skill swap requests on SkillSwap.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Swaps workspace',
    breadcrumbName: 'Swaps',
  },
  messages: {
    page: 'messages',
    path: '/messages',
    canonicalUrl: `${SITE_ORIGIN}/messages`,
    title: 'Direct Messages | SkillSwap',
    description:
      'Private direct messages with your SkillSwap peers and swap partners.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Direct Messages',
    breadcrumbName: 'Messages',
  },
  wallet: {
    page: 'wallet',
    path: '/wallet',
    canonicalUrl: `${SITE_ORIGIN}/wallet`,
    title: 'Wallet & SkillCoin Rewards | SkillSwap',
    description:
      'View your private SkillCoin balance, daily streak rewards, and transaction ledger on SkillSwap.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Wallet and SkillCoin Rewards',
    breadcrumbName: 'Rewards',
  },
  profile: {
    page: 'profile',
    path: '/profile',
    canonicalUrl: `${SITE_ORIGIN}/profile`,
    title: 'Your Account Profile | SkillSwap',
    description:
      'Manage your personal SkillSwap account profile, notifications, and offered skills.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Account Profile',
    breadcrumbName: 'Profile',
  },
  approvals: {
    page: 'approvals',
    path: '/approvals',
    canonicalUrl: `${SITE_ORIGIN}/approvals`,
    title: 'Course Approvals Moderation | SkillSwap',
    description:
      'Internal SkillSwap moderation queue for reviewing pending course submissions.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Course Approvals',
    breadcrumbName: 'Approvals',
  },
  admin: {
    page: 'admin',
    path: '/admin',
    canonicalUrl: `${SITE_ORIGIN}/admin`,
    title: 'Admin Console | SkillSwap',
    description:
      'Internal SkillSwap administration and moderation console.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'SkillSwap Admin Console',
    breadcrumbName: 'Admin',
  },
};

export function getSeoForPage(page: AppPage): PageSeoMeta {
  return PAGE_SEO_CONFIG[page] ?? PAGE_SEO_CONFIG.landing;
}

export function getSeoForPath(pathname: string, search = ''): PageSeoMeta {
  if (search.includes('nativeGoogleAuth=1')) {
    return {
      ...PAGE_SEO_CONFIG.landing,
      title: 'Sign in to SkillSwap',
      description: 'Authentication bridge for SkillSwap.',
      robots: NOINDEX_ROBOTS,
      indexable: false,
    };
  }
  const page = getPageFromPathname(pathname);
  return getSeoForPage(page);
}

export function isPrivateNoindexPath(pathname: string, search = ''): boolean {
  if (search.includes('nativeGoogleAuth=1')) return true;
  const normalized =
    pathname === '/' ? '/' : pathname.replace(/\/+$/, '').toLowerCase() || '/';
  return (
    normalized.startsWith('/api/') ||
    normalized === '/api' ||
    PRIVATE_NOINDEX_PATHS.includes(normalized)
  );
}

export function buildStructuredDataObject(page: AppPage): Record<string, unknown> {
  const meta = getSeoForPage(page);
  const organizationNode = {
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: LOGO_URL,
      width: 676,
      height: 663,
    },
    description:
      'SkillSwap is a peer-to-peer skill exchange community and course marketplace where members swap expertise for free or publish courses for SkillCoins.',
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    name: SITE_NAME,
    alternateName: 'SkillSwap Community',
    url: `${SITE_ORIGIN}/`,
    inLanguage: 'en',
    publisher: {
      '@id': `${SITE_ORIGIN}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_ORIGIN}/courses?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const graph: Record<string, unknown>[] = [organizationNode, websiteNode];

  if (meta.indexable) {
    const pageUrl = `${SITE_ORIGIN}${getPathnameForPage(page)}`;
    graph.push({
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en',
      isPartOf: {
        '@id': `${SITE_ORIGIN}/#website`,
      },
      about: {
        '@id': `${SITE_ORIGIN}/#organization`,
      },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: meta.ogImage,
      },
    });

    if (page !== 'landing') {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${SITE_ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: meta.breadcrumbName,
            item: pageUrl,
          },
        ],
      });
    }
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildStructuredDataJson(page: AppPage): string {
  return JSON.stringify(buildStructuredDataObject(page));
}
