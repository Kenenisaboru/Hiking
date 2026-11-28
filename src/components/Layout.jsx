import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  CheckSquare,
  Users,
  CalendarClock,
  Backpack,
  BarChart3,
  Image as ImageIcon,
  MoreHorizontal,
  WifiOff,
  Flame,
} from 'lucide-react';
import StarryBackground from './StarryBackground';
import InstallBanner from './InstallBanner';
import { useI18n } from '../i18n/I18nContext';
import { EVENT } from '../config/event';

const NAV_ITEMS = [
  { to: '/', key: 'nav.home', icon: Home, end: true },
  { to: '/rsvp', key: 'nav.rsvp', icon: CheckSquare },
  { to: '/going', key: 'nav.going', icon: Users },
  { to: '/schedule', key: 'nav.schedule', icon: CalendarClock },
  { to: '/packing', key: 'nav.packing', icon: Backpack },
  { to: '/polls', key: 'nav.polls', icon: BarChart3 },
  { to: '/gallery', key: 'nav.gallery', icon: ImageIcon },
  { to: '/more', key: 'nav.more', icon: MoreHorizontal },
];

export default function Layout({ children }) {
  const { t } = useI18n();
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return (
    <div className="relative min-h-dvh flex flex-col bg-forest-gradient text-cream">
      <StarryBackground />

      <header className="sticky top-0 z-30 border-b border-cream/10 bg-forest/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber/40 bg-amber/15 text-amber shadow-inner">
              <Flame className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold uppercase tracking-widest text-amber">
                {EVENT.department}
              </p>
              <p className="truncate text-sm font-extrabold tracking-tight text-cream">
                {EVENT.title}
              </p>
            </div>
          </div>
          <InstallBanner />
        </div>

        {isOffline && (
          <div
            role="status"
            className="flex items-center justify-center gap-1.5 border-t border-orange/25 bg-orange/15 px-3 py-1 text-xs font-semibold text-amber"
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('common.offlineBadge')}</span>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto w-full max-w-lg flex-1 px-4 pb-28 pt-4">
        {children}
      </main>

      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-cream/15 bg-forest-deep/90 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
      >
        <div className="relative mx-auto max-w-lg">
          <div className="flex items-center gap-0.5 overflow-x-auto snap-x snap-mandatory no-scrollbar px-2 py-1.5">
            {NAV_ITEMS.map(({ to, key, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `relative snap-start flex min-w-[64px] flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] transition-all min-h-[54px] active:scale-95 ${
                    isActive
                      ? 'bg-amber/15 text-amber font-bold shadow-[inset_0_0_0_1px_rgba(245,168,59,0.3)]'
                      : 'text-cream-muted/75 hover:bg-cream/5 hover:text-cream font-medium'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0.5 h-0.5 w-6 rounded-full bg-amber"
                      />
                    )}
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="truncate max-w-[60px]">{t(key)}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}
