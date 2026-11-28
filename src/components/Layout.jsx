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

      <header className="sticky top-0 z-30 border-b border-cream/10 bg-forest/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold uppercase tracking-wider text-amber">
              {EVENT.department}
            </p>
            <p className="truncate text-sm font-bold text-cream">{EVENT.title}</p>
          </div>
          <InstallBanner />
        </div>
        {isOffline && (
          <div
            role="status"
            className="flex items-center justify-center gap-1.5 bg-orange/20 px-3 py-1 text-xs font-medium text-amber"
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('common.offlineBadge')}</span>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto w-full max-w-lg flex-1 px-4 pb-24 pt-4">
        {children}
      </main>

      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-cream/15 bg-forest-deep/95 backdrop-blur-lg pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto flex max-w-lg items-center overflow-x-auto no-scrollbar px-1 py-1">
          {NAV_ITEMS.map(({ to, key, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-w-[60px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-2 text-[11px] font-medium transition min-h-[52px] ${
                  isActive
                    ? 'bg-amber/15 text-amber font-bold'
                    : 'text-cream-muted/80 hover:text-cream'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[58px]">{t(key)}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
