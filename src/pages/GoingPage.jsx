import { useState, useMemo } from 'react';
import { Users, Search } from 'lucide-react';
import { useRsvps } from '../hooks/useRsvps';
import { useI18n } from '../i18n/I18nContext';
import { LoadingState, ErrorState } from '../components/StatusFeedback';

const BADGE_STYLES = {
  going: 'bg-mint/20 text-mint border-mint/40',
  maybe: 'bg-amber/20 text-amber border-amber/40',
  cant: 'bg-coral/20 text-coral border-coral/40',
};

const AVATAR_STYLES = {
  going: 'bg-mint/20 text-mint border-mint/50',
  maybe: 'bg-amber/20 text-amber border-amber/50',
  cant: 'bg-coral/20 text-coral border-coral/40',
};

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function GoingPage() {
  const { t } = useI18n();
  const { rsvps, loading, error, reload } = useRsvps();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rsvps.filter((r) => {
      if (filter !== 'all' && r.status !== filter) return false;
      if (q && !r.name.toLowerCase().includes(q) && !(r.note || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [rsvps, filter, query]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const goingList = rsvps.filter((r) => r.status === 'going');
  const maybeCount = rsvps.filter((r) => r.status === 'maybe').length;
  const totalHeadcount = goingList.reduce((sum, r) => sum + 1 + (Number(r.guests) || 0), 0);

  return (
    <div className="space-y-5 animate-fade-up">
      <header>
        <h1 className="text-2xl font-extrabold text-cream">{t('going.title')}</h1>
        <p className="mt-1 text-sm text-lavender">{t('going.subtitle')}</p>
      </header>

      <section className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-dashed border-amber/40 bg-surface p-3 text-center backdrop-blur-sm">
          <div className="text-2xl font-extrabold text-mint">{goingList.length}</div>
          <div className="text-xs text-lavender">{t('going.totalGoing')}</div>
        </div>
        <div className="rounded-2xl border border-dashed border-amber/40 bg-surface p-3 text-center backdrop-blur-sm">
          <div className="text-2xl font-extrabold text-amber">{maybeCount}</div>
          <div className="text-xs text-lavender">{t('going.totalMaybe')}</div>
        </div>
        <div className="rounded-2xl border border-dashed border-amber/40 bg-surface p-3 text-center backdrop-blur-sm">
          <div className="text-2xl font-extrabold text-coral">{totalHeadcount}</div>
          <div className="text-xs text-lavender">{t('going.totalGuests')}</div>
        </div>
      </section>

      <div className="space-y-2.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-lavender/70"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search classmates..."
            aria-label="Search classmates"
            className="w-full rounded-xl border border-glass bg-night/70 py-2.5 pl-10 pr-4 text-sm text-cream placeholder:text-lavender/55 focus:border-amber focus:outline-none"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {['all', 'going', 'maybe', 'cant'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition min-h-[36px] ${
                filter === key
                  ? 'border-amber bg-amber text-night'
                  : 'border-glass bg-surface text-lavender hover:border-amber/40'
              }`}
            >
              {key === 'all' ? 'All' : t(`rsvp.statuses.${key}`)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-glass bg-surface p-8 text-center text-sm text-lavender backdrop-blur-sm">
          <Users className="mx-auto mb-2 h-8 w-8 text-amber/70" aria-hidden="true" />
          {t('going.empty')}
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((person) => (
            <li
              key={person.id}
              className="flex items-start gap-3.5 rounded-2xl border border-glass bg-surface p-4 backdrop-blur-sm"
            >
              <div
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold ${
                  AVATAR_STYLES[person.status] || AVATAR_STYLES.maybe
                }`}
              >
                {getInitials(person.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-bold text-cream">{person.name}</span>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      BADGE_STYLES[person.status] || BADGE_STYLES.maybe
                    }`}
                  >
                    {t(`rsvp.statuses.${person.status}`)}
                  </span>
                </div>
                {person.guests > 0 && (
                  <p className="mt-1 text-xs font-medium text-amber">
                    {t('going.guestCount', { count: person.guests })}
                  </p>
                )}
                {person.note && (
                  <p className="mt-1.5 text-sm text-lavender">{person.note}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
