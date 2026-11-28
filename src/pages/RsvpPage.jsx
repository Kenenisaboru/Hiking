import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, Users } from 'lucide-react';
import { useRsvps } from '../hooks/useRsvps';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';

const STATUS_OPTIONS = ['going', 'maybe', 'cant'];

export default function RsvpPage() {
  const { t } = useI18n();
  const { showToast } = useToast();
  const { myRsvp, submitRsvp, submitting, error } = useRsvps();
  const [name, setName] = useState('');
  const [status, setStatus] = useState('going');
  const [guests, setGuests] = useState(0);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [saved, setSaved] = useState(false);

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

  return (
    <div className="space-y-5 animate-fade-up">
      <header>
        <h1 className="text-2xl font-extrabold text-cream">{t('rsvp.title')}</h1>
        <p className="mt-1 text-sm text-cream-muted">{t('rsvp.subtitle')}</p>
      </header>

      {saved && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-amber/50 bg-amber/15 p-4 text-sm font-semibold text-amber"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t('rsvp.success')}</span>
          </div>
          <Link
            to="/going"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber px-3 py-1 text-xs font-bold text-forest-deep"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('nav.going')}</span>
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
            rows={3}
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
    </div>
  );
}
