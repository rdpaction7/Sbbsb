import type { AppPage } from '../components/layout/TopNav.tsx';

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

export function navigateSpaLink(
  e: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; preventDefault: () => void },
  targetPath: string
): void {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || typeof window === 'undefined') {
    return;
  }
  e.preventDefault();
  if (window.location.pathname !== targetPath) {
    try {
      window.history.pushState(null, '', targetPath);
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch {
      window.location.assign(targetPath);
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
