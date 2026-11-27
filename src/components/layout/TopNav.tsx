import React from 'react';

export type AppPage =
  | 'landing'
  | 'discover'
  | 'courses'
  | 'swaps'
  | 'messages'
  | 'wallet'
  | 'profile'
  | 'approvals'
  | 'admin'
  | 'privacy'
  | 'terms';

interface TopNavProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  onOpenAuth: () => void;
  isSignedIn: boolean;
  isDemo: boolean;
  isAdmin: boolean;
  isOwner?: boolean;
  pendingAdminCount?: number;
  balance: number;
  displayName: string;
}

export function TopNav({
  activePage,
  onNavigate,
  onOpenAuth,
  isSignedIn,
  isDemo,
  isAdmin,
  isOwner = false,
  pendingAdminCount = 0,
  balance,
  displayName,
}: TopNavProps) {
  const navItems: Array<{ id: AppPage; label: string }> = [
    { id: 'discover', label: 'Discover' },
    { id: 'courses', label: 'Courses' },
    { id: 'swaps', label: 'Swaps' },
    { id: 'messages', label: 'Messages' },
    { id: 'wallet', label: 'Rewards' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2D8C8] bg-[#FAF7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="group inline-flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#8C6239]"
        >
          <img
            src="/assets/aistudio/IMG_20261119_191512_b466a815.jpg"
            alt="SkillSwap Logo"
            className="h-9 w-9 shrink-0 rounded-full border border-[#E2D8C8] object-cover shadow-xs"
          />
          <span className="font-serif-display text-xl font-semibold tracking-tight text-[#231B15]">
            SkillSwap
          </span>
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#8C6239] ${
                  active
                    ? 'border-[#8C6239] text-[#231B15]'
                    : 'border-transparent text-[#5E5044] hover:text-[#231B15]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('approvals')}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#8C6239] ${
                  activePage === 'approvals'
                    ? 'border-[#8C6239] text-[#231B15]'
                    : 'border-transparent text-[#8C6239] hover:text-[#231B15]'
                }`}
              >
                <span>Approvals</span>
                {pendingAdminCount > 0 && (
                  <span className="font-mono-tabular rounded bg-[#8C6239] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#FAF7F2]">
                    {pendingAdminCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#8C6239] ${
                  activePage === 'admin'
                    ? 'border-[#8C6239] text-[#231B15]'
                    : 'border-transparent text-[#8C6239] hover:text-[#231B15]'
                }`}
              >
                <span>{isOwner ? 'Owner' : 'Admin'}</span>
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center">
          {isSignedIn ? (
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="shrink-0 whitespace-nowrap rounded-lg border border-[#E2D8C8] bg-[#FFFDF9] px-4 py-2 text-sm font-medium text-[#231B15] transition-colors hover:bg-[#F3EDE2] focus-visible:outline-2 focus-visible:outline-[#8C6239]"
            >
              <span className="max-w-[140px] truncate align-bottom inline-block">{displayName}</span>
              <span aria-hidden="true" className="mx-2 text-[#847566]">·</span>
              <span className="font-mono-tabular text-[#8C6239]">{balance} SC</span>
            </button>
          ) : isDemo ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="shrink-0 whitespace-nowrap rounded-lg bg-[#231B15] px-4 py-2 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E25] focus-visible:outline-2 focus-visible:outline-[#8C6239]"
            >
              Demo Mode · Sign In
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="shrink-0 whitespace-nowrap rounded-lg bg-[#231B15] px-4 py-2 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E25] focus-visible:outline-2 focus-visible:outline-[#8C6239]"
            >
              Join SkillSwap
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
