import type { AppPage } from '../components/layout/TopNav.tsx';
import { getPageFromPathname, getPathnameForPage } from './appRoutes.ts';

export const SITE_ORIGIN = 'https://knackbit.is-a.dev';
export const SITE_NAME = 'KnackBit';
export const SITE_ALTERNATE_NAMES = ['KnackBit', 'Knackbit', 'knackbit.is-a.dev'] as const;
export const OG_IMAGE_URL = `${SITE_ORIGIN}/assets/og-skillswap.jpg`;
export const LOGO_URL = `${SITE_ORIGIN}/favicon.png`;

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

export interface LandingFaqItem {
  question: string;
  answer: string;
}

export const LANDING_FAQS: readonly LandingFaqItem[] = [
  {
    question: 'What is KnackBit?',
    answer:
      'KnackBit (knackbit.is-a.dev) is a peer-to-peer skill exchange community and online course marketplace where members swap skills for free or publish structured courses for SkillCoins.',
  },
  {
    question: 'How do free peer-to-peer skill swaps work on KnackBit?',
    answer:
      'Create a profile listing the skills you can teach and what you want to learn, browse mentors on the Discover page, send a swap request, and coordinate sessions via direct messages with zero platform fees.',
  },
  {
    question: 'What are SkillCoins and how do courses work?',
    answer:
      'SkillCoins (SC) are in-app learning credits used on KnackBit to unlock creator-published courses priced between 1 and 50 SC, alongside 100+ free open courses available to browse.',
  },
  {
    question: 'Can I use KnackBit on both web and Android?',
    answer:
      'Yes. You can use KnackBit directly in any desktop or mobile browser at knackbit.is-a.dev or install the official KnackBit Android app.',
  },
];

interface GroundedCourseSchemaEntry {
  name: string;
  description: string;
  category: string;
}

const FEATURED_COURSES_FOR_SCHEMA: readonly GroundedCourseSchemaEntry[] = [
  {
    name: 'Typography & Editorial Layout on the Web',
    category: 'Design & Typography',
    description:
      'Open-licensed lectures covering web typography, baseline grids, readable column measure, and visual hierarchy.',
  },
  {
    name: 'TypeScript & Distributed Systems Architecture',
    category: 'Software Architecture',
    description:
      'Structured lessons on type-safe APIs, backend persistence modeling, and reliable web application architecture.',
  },
  {
    name: 'Wheel Throwing & Studio Ceramics Craft',
    category: 'Ceramics & Studio Craft',
    description:
      'Practical studio guidance covering clay preparation, wheel throwing posture, trimming, and kiln glaze planning.',
  },
  {
    name: 'Acoustic Arrangement & Audio Mixing Fundamentals',
    category: 'Audio & Music Production',
    description:
      'Hands-on instruction for acoustic instrument arrangement, microphone placement, and balanced stereo mixing.',
  },
  {
    name: 'Editorial Writing & Clear Storytelling',
    category: 'Languages & Writing',
    description:
      'Foundational workshops on concise essays, technical clarity, and structured narrative editing.',
  },
];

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
    title: 'KnackBit — Peer Skill Swap & Online Course Marketplace',
    description:
      'Learn and teach on KnackBit (knackbit.is-a.dev). Swap skills for free with peers, browse 100+ open courses, publish classes, and earn SkillCoins.',
    robots: INDEX_ROBOTS,
    indexable: true,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'Creators and learners collaborating around a sunlit table in the KnackBit studio',
    breadcrumbName: 'Home',
  },
  discover: {
    page: 'discover',
    path: '/discover',
    canonicalUrl: `${SITE_ORIGIN}/discover`,
    title: 'Discover Skills & Peer Mentors Free | KnackBit',
    description:
      'Browse KnackBit skill listings and community mentors. Propose free peer-to-peer skill swaps, message partners directly, and learn without fees.',
    robots: INDEX_ROBOTS,
    indexable: true,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Discover directory of skills and peer mentors',
    breadcrumbName: 'Discover Skills',
  },
  courses: {
    page: 'courses',
    path: '/courses',
    canonicalUrl: `${SITE_ORIGIN}/courses`,
    title: 'Free & SkillCoin Courses — Course Catalog | KnackBit',
    description:
      'Explore 100+ free open courses and creator-published classes across design, software architecture, ceramics, writing, and audio on KnackBit.',
    robots: INDEX_ROBOTS,
    indexable: true,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Course Marketplace featuring free and SkillCoin-priced classes',
    breadcrumbName: 'Courses',
  },
  privacy: {
    page: 'privacy',
    path: '/privacy',
    canonicalUrl: `${SITE_ORIGIN}/privacy`,
    title: 'Privacy Policy & Data Protection | KnackBit',
    description:
      'Read how KnackBit collects, uses, and protects your account, profile, skill swap, messaging, and course information at knackbit.is-a.dev.',
    robots: INDEX_ROBOTS,
    indexable: true,
    ogType: 'article',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Privacy Policy',
    breadcrumbName: 'Privacy Policy',
  },
  terms: {
    page: 'terms',
    path: '/terms',
    canonicalUrl: `${SITE_ORIGIN}/terms`,
    title: 'Terms of Service & Community Rules | KnackBit',
    description:
      'Review KnackBit Terms of Service covering free peer skill swaps, creator course ownership, community guidelines, and SkillCoins rules.',
    robots: INDEX_ROBOTS,
    indexable: true,
    ogType: 'article',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Terms of Service',
    breadcrumbName: 'Terms of Service',
  },
  swaps: {
    page: 'swaps',
    path: '/swaps',
    canonicalUrl: `${SITE_ORIGIN}/swaps`,
    title: 'My Skill Swaps | KnackBit',
    description:
      'Manage your private incoming and outgoing peer skill swap requests on KnackBit.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Swaps workspace',
    breadcrumbName: 'Swaps',
  },
  messages: {
    page: 'messages',
    path: '/messages',
    canonicalUrl: `${SITE_ORIGIN}/messages`,
    title: 'Direct Messages | KnackBit',
    description:
      'Private direct messages with your KnackBit peers and swap partners.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Direct Messages',
    breadcrumbName: 'Messages',
  },
  wallet: {
    page: 'wallet',
    path: '/wallet',
    canonicalUrl: `${SITE_ORIGIN}/wallet`,
    title: 'Wallet & SkillCoin Rewards | KnackBit',
    description:
      'View your private SkillCoin balance, daily streak rewards, and transaction ledger on KnackBit.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Wallet and SkillCoin Rewards',
    breadcrumbName: 'Rewards',
  },
  profile: {
    page: 'profile',
    path: '/profile',
    canonicalUrl: `${SITE_ORIGIN}/profile`,
    title: 'Your Account Profile | KnackBit',
    description:
      'Manage your personal KnackBit account profile, notifications, and offered skills.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Account Profile',
    breadcrumbName: 'Profile',
  },
  approvals: {
    page: 'approvals',
    path: '/approvals',
    canonicalUrl: `${SITE_ORIGIN}/approvals`,
    title: 'Course Approvals Moderation | KnackBit',
    description:
      'Internal KnackBit moderation queue for reviewing pending course submissions.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Course Approvals',
    breadcrumbName: 'Approvals',
  },
  admin: {
    page: 'admin',
    path: '/admin',
    canonicalUrl: `${SITE_ORIGIN}/admin`,
    title: 'Admin Console | KnackBit',
    description:
      'Internal KnackBit administration and moderation console.',
    robots: NOINDEX_ROBOTS,
    indexable: false,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: 'KnackBit Admin Console',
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
      title: 'Sign in to KnackBit',
      description: 'Authentication bridge for KnackBit.',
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
    alternateName: [...SITE_ALTERNATE_NAMES],
    url: `${SITE_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_ORIGIN}/#logo`,
      url: LOGO_URL,
      contentUrl: LOGO_URL,
      width: 512,
      height: 512,
      caption: 'KnackBit',
    },
    image: OG_IMAGE_URL,
    description:
      'KnackBit (knackbit.is-a.dev) is a peer-to-peer skill exchange community and course marketplace where members swap expertise for free or publish courses for SkillCoins.',
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    name: SITE_NAME,
    alternateName: [...SITE_ALTERNATE_NAMES],
    url: `${SITE_ORIGIN}/`,
    description: PAGE_SEO_CONFIG.landing.description,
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
    const pageType =
      page === 'courses' || page === 'discover' ? ['WebPage', 'CollectionPage'] : 'WebPage';

    graph.push({
      '@type': pageType,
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

    if (page === 'landing') {
      graph.push({
        '@type': 'WebApplication',
        '@id': `${SITE_ORIGIN}/#webapp`,
        name: SITE_NAME,
        alternateName: 'Knackbit',
        url: `${SITE_ORIGIN}/`,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Web, Android',
        browserRequirements: 'Requires JavaScript',
        description: PAGE_SEO_CONFIG.landing.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        featureList: [
          'Free peer-to-peer skill swaps with zero fees',
          '100+ free open courses and SkillCoin-priced creator classes',
          'Direct messaging with community mentors and swap partners',
          'Creator studio for publishing lessons and earning SkillCoins',
        ],
        publisher: {
          '@id': `${SITE_ORIGIN}/#organization`,
        },
      });

      graph.push({
        '@type': 'FAQPage',
        '@id': `${SITE_ORIGIN}/#faq`,
        mainEntity: LANDING_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      });
    }

    if (page === 'courses') {
      graph.push({
        '@type': 'ItemList',
        '@id': `${SITE_ORIGIN}/courses#catalog`,
        name: 'Featured Open Courses on KnackBit',
        itemListOrder: 'https://schema.org/ItemListUnordered',
        numberOfItems: FEATURED_COURSES_FOR_SCHEMA.length,
        itemListElement: FEATURED_COURSES_FOR_SCHEMA.map((c, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Course',
            name: c.name,
            description: c.description,
            about: c.category,
            provider: {
              '@id': `${SITE_ORIGIN}/#organization`,
            },
            url: `${SITE_ORIGIN}/courses`,
          },
        })),
      });
    }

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
