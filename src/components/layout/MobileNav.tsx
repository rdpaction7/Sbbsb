import React from 'react';
import { BookOpen, ClipboardCheck, Compass, Coins, MessageSquare, Repeat, User } from 'lucide-react';
import type { AppPage } from './TopNav';

interface MobileNavProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  isAdmin?: boolean;
  pendingCount?: number;
}

export function MobileNav({
  activePage,
  onNavigate,
  isAdmin = false,
  pendingCount = 0,
}: MobileNavProps) {
  const items: Array<{ id: AppPage; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }> = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'swaps', label: 'Swaps', icon: Repeat },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'wallet', label: 'Rewards', icon: Coins },
    ...(isAdmin
      ? [
          {
            id: 'approvals' as AppPage,
            label: 'Approve',
            icon: ClipboardCheck,
            badge: pendingCount > 0 ? pendingCount : undefined,
          },
        ]
      : []),
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className={`fixed bottom-0 left-0 right-0 z-50 grid border-t border-[#E2D8C8] bg-[#FAF7F2]/95 [transform:translate3d(0,0,0)] md:hidden ${
        isAdmin ? 'grid-cols-7' : 'grid-cols-6'
      }`}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] sm:text-[11px] font-medium transition-colors ${
              active ? 'text-[#231B15]' : 'text-[#847566] hover:text-[#231B15]'
            }`}
          >
            <div className="relative">
              <Icon className={`h-4 w-4 ${active ? 'text-[#8C6239]' : ''}`} />
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="font-mono-tabular absolute -right-2.5 -top-1.5 rounded bg-[#8C6239] px-1 py-[1px] text-[9px] font-semibold leading-none text-[#FAF7F2]">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </div>
            <span className="max-w-full truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
