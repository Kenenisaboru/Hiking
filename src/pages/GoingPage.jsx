import { Users } from 'lucide-react';
import { useRsvps } from '../hooks/useRsvps';
import { useI18n } from '../i18n/I18nContext';
import { LoadingState, ErrorState } from '../components/StatusFeedback';

const BADGE_STYLES = {
  going: 'bg-amber/20 text-amber border-amber/40',
  maybe: 'bg-cream/10 text-cream-muted border-cream/25',
  cant: 'bg-orange/20 text-orange border-orange/40',
};

export default function GoingPage() {
  const { t } = useI18n();
  const { rsvps, loading, error, reload } = useRsvps();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const goingList = rsvps.filter((r) => r.status === 'going');
  const maybeCount = rsvps.filter((r) => r.status === 'maybe').length;
  const totalHeadcount = goingList.reduce((sum, r) => sum + 1 + (Number(r.guests) || 0), 0);

  return (
    <div className="space-y-5 animate-fade-up">
      <header>
        <h1 className="text-2xl font-extrabold text-cream">{t('going.title')}</h1>
        <p className="mt-1 text-sm text-cream-muted">{t('going.subtitle')}</p>
      </header>

      <section className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-dashed border-amber/45 bg-forest-light/70 p-3 text-center">
          <div className="text-2xl font-extrabold text-amber">{goingList.length}</div>
          <div className="text-xs text-cream-muted">{t('going.totalGoing')}</div>
        </div>
        <div className="rounded-2xl border border-dashed border-cream/25 bg-forest-light/70 p-3 text-center">
          <div className="text-2xl font-extrabold text-cream">{maybeCount}</div>
          <div className="text-xs text-cream-muted">{t('going.totalMaybe')}</div>
        </div>
        <div className="rounded-2xl border border-dashed border-orange/45 bg-forest-light/70 p-3 text-center">
          <div className="text-2xl font-extrabold text-orange">{totalHeadcount}</div>
          <div className="text-xs text-cream-muted">{t('going.totalGuests')}</div>
        </div>
      </section>

      {rsvps.length === 0 ? (
        <div className="rounded-2xl border border-cream/15 bg-forest-light/60 p-8 text-center text-sm text-cream-muted">
          <Users className="mx-auto mb-2 h-8 w-8 text-amber/70" aria-hidden="true" />
          {t('going.empty')}
        </div>
      ) : (
        <ul className="space-y-3">
          {rsvps.map((person) => (
            <li
              key={person.id}
              className="rounded-2xl border border-cream/15 bg-forest-light/70 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-cream">{person.name}</span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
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
                <p className="mt-1.5 text-sm text-cream-muted">{person.note}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
