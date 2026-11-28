import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Minus,
  Plus,
  Users,
  Search,
  CreditCard,
  Sparkles,
} from 'lucide-react';
import { useRsvps } from '../hooks/useRsvps';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import { LoadingState, ErrorState } from '../components/StatusFeedback';

const STATUS_OPTIONS = ['going', 'maybe', 'cant'];

const BADGE_STYLES = {
  going: 'bg-amber/20 text-amber border-amber/40',
  maybe: 'bg-cream/10 text-cream-muted border-cream/25',
  cant: 'bg-orange/20 text-orange border-orange/40',
};

const AVATAR_STYLES = {
  going: 'bg-amber/20 text-amber border-amber/50',
  maybe: 'bg-cream/10 text-cream border-cream/25',
  cant: 'bg-orange/20 text-orange border-orange/40',
};

function getInitials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function RsvpPage() {
  const { t } = useI18n();
  const { showToast } = useToast();
  const { rsvps, myRsvp, submitRsvp, submitting, loading, error, reload } = useRsvps();

  const [name, setName] = useState('');
  const [status, setStatus] = useState('going');
  const [guests, setGuests] = useState(0);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [saved, setSaved] = useState(false);

  // Filter & Search for the "Who's Going" section below
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (myRsvp) {
      setName(myRsvp.name || '');
      setStatus(myRsvp.status || 'going');
      setGuests(Number(myRsvp.guests) || 0);
      setNote(myRsvp.note || '');
    }
  }, [myRsvp]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaved(false);
    if (!name.trim()) {
      setFormError(t('rsvp.nameRequired'));
      return;
    }
    try {
      await submitRsvp({ name, status, guests, note });
      setSaved(true);
      showToast(t('rsvp.success'));
    } catch {
      showToast(t('common.error'), 'error');
    }
  };

  const goingList = rsvps.filter((r) => r.status === 'going');
  const maybeCount = rsvps.filter((r) => r.status === 'maybe').length;
  const totalHeadcount = goingList.reduce((sum, r) => sum + 1 + (Number(r.guests) || 0), 0);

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

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold text-cream sm:text-3xl">{t('rsvp.title')}</h1>
        <p className="text-sm text-cream-muted">{t('rsvp.subtitle')}</p>
      </header>

      {/* Success Notification */}
      {saved && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-amber/50 bg-amber/15 p-4 text-sm font-semibold text-amber shadow-lg"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t('rsvp.success')}</span>
          </div>
          <Link
            to="/pay"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cta-gradient px-3.5 py-1.5 text-xs font-extrabold text-forest-deep shadow"
          >
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('home.payQuickBtn')}</span>
          </Link>
        </div>
      )}

      {(formError || error) && (
        <div
          role="alert"
          className="rounded-2xl border border-orange/60 bg-orange/15 p-3.5 text-sm text-cream"
        >
          {formError || error}
        </div>
      )}

      {/* RSVP FORM */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-cream/15 bg-forest-light/75 p-5 shadow-xl"
      >
        <div>
          <label htmlFor="rsvp-name" className="block text-xs font-bold uppercase tracking-wider text-amber">
            {t('rsvp.nameLabel')}
          </label>
          <input
            id="rsvp-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('rsvp.namePlaceholder')}
            className="mt-2 w-full rounded-xl border border-cream/20 bg-forest-deep/85 px-4 py-3 text-base text-cream placeholder:text-cream-muted/50 focus:border-amber focus:outline-none"
          />
        </div>

        <fieldset>
          <legend className="text-xs font-bold uppercase tracking-wider text-amber">
            {t('rsvp.statusLabel')}
          </legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {STATUS_OPTIONS.map((opt) => {
              const active = status === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatus(opt)}
                  aria-pressed={active}
                  className={`min-h-[48px] rounded-xl border px-3 py-2.5 text-sm font-bold transition active:scale-95 ${
                    active
                      ? 'border-amber bg-amber text-forest-deep shadow'
                      : 'border-cream/20 bg-forest-deep/60 text-cream-muted hover:border-amber/50'
                  }`}
                >
                  {t(`rsvp.statuses.${opt}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-amber">
            {t('rsvp.guestsLabel')}
          </span>
          <div className="mt-2 inline-flex items-center gap-4 rounded-xl border border-cream/20 bg-forest-deep/85 px-3 py-1.5">
            <button
              type="button"
              onClick={() => setGuests((g) => Math.max(0, g - 1))}
              aria-label="Decrease extra guests"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-cream hover:bg-forest-light"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-[24px] text-center text-lg font-bold tabular-nums text-amber">
              {guests}
            </span>
            <button
              type="button"
              onClick={() => setGuests((g) => Math.min(10, g + 1))}
              aria-label="Increase extra guests"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-cream hover:bg-forest-light"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="rsvp-note" className="block text-xs font-bold uppercase tracking-wider text-amber">
            {t('rsvp.noteLabel')}
          </label>
          <textarea
            id="rsvp-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('rsvp.notePlaceholder')}
            className="mt-2 w-full rounded-xl border border-cream/20 bg-forest-deep/85 px-4 py-3 text-sm text-cream placeholder:text-cream-muted/50 focus:border-amber focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[52px] w-full rounded-full bg-cta-gradient px-6 py-3 text-base font-extrabold text-forest-deep shadow-lg transition hover:brightness-105 active:scale-95 disabled:opacity-60"
        >
          {submitting
            ? t('rsvp.submitting')
            : myRsvp
            ? `Update RSVP (${t(`rsvp.statuses.${status}`)})`
            : t('rsvp.submit')}
        </button>
      </form>

      {/* WHO'S GOING LIST & HEADCOUNT BELOW THE FORM */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-cream">{t('going.title')}</h2>
            <p className="text-xs text-cream-muted">{t('going.subtitle')}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber/20 px-3 py-1 text-xs font-bold text-amber">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{totalHeadcount} total</span>
          </span>
        </div>

        {/* Headcount Stat Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-dashed border-amber/45 bg-forest-light/75 p-3 text-center">
            <div className="text-2xl font-extrabold text-amber">{goingList.length}</div>
            <div className="text-xs text-cream-muted">{t('going.totalGoing')}</div>
          </div>
          <div className="rounded-2xl border border-dashed border-cream/25 bg-forest-light/75 p-3 text-center">
            <div className="text-2xl font-extrabold text-cream">{maybeCount}</div>
            <div className="text-xs text-cream-muted">{t('going.totalMaybe')}</div>
          </div>
          <div className="rounded-2xl border border-dashed border-orange/45 bg-forest-light/75 p-3 text-center">
            <div className="text-2xl font-extrabold text-orange">{totalHeadcount}</div>
            <div className="text-xs text-cream-muted">{t('going.totalGuests')}</div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="space-y-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-muted/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search classmates..."
              aria-label="Search classmates"
              className="w-full rounded-xl border border-cream/20 bg-forest-deep/80 py-2.5 pl-10 pr-4 text-sm text-cream placeholder:text-cream-muted/50 focus:border-amber focus:outline-none"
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
                    ? 'border-amber bg-amber text-forest-deep'
                    : 'border-cream/20 bg-forest-light/60 text-cream-muted hover:border-amber/40'
                }`}
              >
                {key === 'all' ? 'All' : t(`rsvp.statuses.${key}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Attendees List */}
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-cream/15 bg-forest-light/60 p-8 text-center text-sm text-cream-muted">
            <Users className="mx-auto mb-2 h-8 w-8 text-amber/70" aria-hidden="true" />
            {t('going.empty')}
          </div>
        ) : (
          <ul className="space-y-3">
            {filtered.map((person) => (
              <li
                key={person.id}
                className="flex items-start gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/75 p-4"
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
                    <p className="mt-1.5 text-sm text-cream-muted">{person.note}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
