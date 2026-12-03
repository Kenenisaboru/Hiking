import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Minus,
  Plus,
  Users,
  Search,
  CreditCard,
} from 'lucide-react';
import { useRsvps } from '../hooks/useRsvps';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import { LoadingState, ErrorState } from '../components/StatusFeedback';

const STATUS_OPTIONS = ['going', 'maybe', 'cant'];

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
  const nameInputRef = useRef(null);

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
      nameInputRef.current?.focus();
      return;
    }
    try {
      await submitRsvp({ name, status, guests, note });
      setSaved(true);
      showToast(t('rsvp.success'));
    } catch (err) {
      setFormError(err.message || t('common.error'));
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
      {/* Header (Coral / Amber accent) */}
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold text-cream sm:text-3xl">{t('rsvp.title')}</h1>
        <p className="text-sm text-lavender">{t('rsvp.subtitle')}</p>
      </header>

      {/* Success Notification */}
      {saved && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-2xl border border-mint/50 bg-mint/15 p-4 text-sm font-semibold text-mint shadow-lg"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              <span className="block">{t('rsvp.success')}</span>
              <span className="mt-0.5 block text-xs font-medium text-cream">
                Next step: complete your contribution.
              </span>
            </span>
          </div>
          <Link
            to="/pay"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cta-gradient px-3.5 py-1.5 text-xs font-extrabold text-night shadow"
          >
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('home.payQuickBtn')}</span>
          </Link>
        </div>
      )}

      {(formError || error) && (
        <div
          role="alert"
          id="rsvp-form-error"
          aria-live="assertive"
          className="rounded-2xl border border-coral/60 bg-coral/15 p-3.5 text-sm text-cream"
        >
          {formError || error}
        </div>
      )}

      {/* RSVP FORM */}
      <form
        onSubmit={handleSubmit}
        aria-label="Event RSVP form"
        className="space-y-5 rounded-3xl border border-glass bg-surface p-5 shadow-xl backdrop-blur-sm"
      >
        <div>
          <label htmlFor="rsvp-name" className="block text-xs font-bold uppercase tracking-wider text-amber">
            {t('rsvp.nameLabel')}
          </label>
          <input
            ref={nameInputRef}
            id="rsvp-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('rsvp.namePlaceholder')}
            autoComplete="name"
            required
            aria-invalid={Boolean(formError && !name.trim())}
            aria-describedby={formError ? 'rsvp-form-error' : undefined}
            className="mt-2 w-full rounded-xl border border-glass bg-night/70 px-4 py-3 text-base text-cream placeholder:text-lavender/55 focus:border-amber focus:outline-none"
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
                      ? 'border-flame bg-flame text-night shadow'
                      : 'border-glass bg-night/55 text-lavender hover:border-amber/50 hover:text-cream'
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
          <div className="mt-2 inline-flex items-center gap-4 rounded-xl border border-glass bg-night/70 px-3 py-1.5">
            <button
              type="button"
              onClick={() => setGuests((g) => Math.max(0, g - 1))}
              aria-label="Decrease extra guests"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-cream hover:bg-surface"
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
              className="flex h-10 w-10 items-center justify-center rounded-lg text-cream hover:bg-surface"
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
            className="mt-2 w-full rounded-xl border border-glass bg-night/70 px-4 py-3 text-sm text-cream placeholder:text-lavender/55 focus:border-amber focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[52px] w-full rounded-full bg-cta-gradient px-6 py-3 text-base font-extrabold text-night shadow-lg transition hover:brightness-105 active:scale-95 disabled:opacity-60"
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
            <p className="text-xs text-lavender">{t('going.subtitle')}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-coral/20 px-3 py-1 text-xs font-bold text-coral">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{totalHeadcount} total</span>
          </span>
        </div>

        {/* Headcount Stat Cards */}
        <div className="grid grid-cols-3 gap-2.5">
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
        </div>

        {/* Search & Filter */}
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
                    ? 'border-coral bg-coral text-night'
                    : 'border-glass bg-surface text-lavender hover:border-amber/40 hover:text-cream'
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
      </section>
    </div>
  );
}
