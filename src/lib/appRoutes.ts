import type { AppPage } from '@/src/components/layout/TopNav';

export const LEGAL_NOTICE_STORAGE_KEY = 'ss_legal_acknowledged_v1';

const PATH_TO_PAGE: Record<string, AppPage> = {
  '/': 'landing',
  '/discover': 'discover',
  '/courses': 'courses',
  '/swaps': 'swaps',
  '/messages': 'messages',
  '/wallet': 'wallet',
  '/profile': 'profile',
  '/approvals': 'approvals',
  '/admin': 'admin',
  '/privacy': 'privacy',
  '/terms': 'terms',
};

export function getPageFromPathname(pathname: string): AppPage {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '').toLowerCase() || '/';
  return PATH_TO_PAGE[normalized] ?? 'landing';
}

export function getPathnameForPage(page: AppPage): string {
  return page === 'landing' ? '/' : `/${page}`;
}
