import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bus,
  Utensils,
  Tent,
  Flame,
  Music,
  Calendar,
  Clock,
  Phone,
  MapPin,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { EVENT } from '../config/event';
import { useI18n } from '../i18n/I18nContext';

const ACTIVITY_ICONS = {
  Bus,
  Utensils,
  Tent,
  Flame,
  Music,
};

function getTimeLeft(targetIso) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

export default function HomePage() {
  const { t } = useI18n();
  const [countdown, setCountdown] = useState(() => getTimeLeft(EVENT.targetIsoDate));

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(getTimeLeft(EVENT.targetIsoDate));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Hero Card */}
      <section className="overflow-hidden rounded-3xl border border-amber/25 bg-forest-light/70 shadow-xl">
        <div className="relative h-52 w-full sm:h-60">
          <img
            src={EVENT.heroImage}
            alt={`Scenic view of ${EVENT.destination} for ${EVENT.title}`}
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/45 to-transparent" />
          <div className="absolute left-4 top-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/60 bg-forest/85 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {EVENT.pillBadge}
            </span>
          </div>
          <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5 text-xs font-semibold text-cream">
            <MapPin className="h-4 w-4 text-amber shrink-0" aria-hidden="true" />
            <span>
              {t('home.destinationLabel')}: {EVENT.destination}
            </span>
          </div>
        </div>

        <div className="space-y-3 p-5">
          <h1 className="text-2xl font-extrabold tracking-tight text-cream sm:text-3xl">
            {EVENT.title}
          </h1>
          <p className="font-serif text-lg italic text-amber">{EVENT.tagline}</p>
          <p className="text-sm leading-relaxed text-cream-muted">{EVENT.intro}</p>
          <p className="text-sm font-semibold text-amber-soft">{EVENT.highlight}</p>
        </div>
      </section>

      {/* Activity Icon Row */}
      <section aria-label="Event activities" className="grid grid-cols-5 gap-2">
        {EVENT.activities.map((act) => {
          const Icon = ACTIVITY_ICONS[act.icon] || Flame;
          return (
            <div
              key={act.id}
              className="flex flex-col items-center gap-1.5 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber/60 bg-forest-light/80 text-amber shadow-sm">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-medium leading-tight text-cream-muted">
                {t(act.labelKey)}
              </span>
            </div>
          );
        })}
      </section>

      {/* Dashed-Border Info Cards */}
      <section aria-label="Event key details" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-dashed border-amber/45 bg-forest-light/60 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{t('home.dateLabel')}</span>
          </div>
          <p className="mt-1.5 font-serif text-base italic text-cream">
            {EVENT.ethiopianDate}
          </p>
          <p className="font-serif text-sm italic text-cream-muted">
            {EVENT.gregorianDate}
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-amber/45 bg-forest-light/60 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber">
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>{t('home.timeLabel')}</span>
          </div>
          <p className="mt-1.5 font-serif text-lg italic text-cream">
            {EVENT.time}
          </p>
        </div>

        <a
          href={`tel:${EVENT.contact.replace(/[^+\d]/g, '')}`}
          className="rounded-2xl border border-dashed border-amber/45 bg-forest-light/60 p-4 transition hover:border-amber"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber">
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>{t('home.contactLabel')}</span>
          </div>
          <p className="mt-1.5 font-serif text-base italic text-cream underline decoration-amber/40 underline-offset-4">
            {EVENT.contact}
          </p>
        </a>
      </section>

      {/* Live Countdown */}
      <section
        aria-label={t('home.countdownTitle')}
        className="rounded-2xl border border-cream/15 bg-forest-light/70 p-4 text-center"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-amber">
          {t('home.countdownTitle')}
        </p>
        <p className="mt-0.5 text-xs text-cream-muted">
          {EVENT.ethiopianDate} • {EVENT.gregorianDate}
        </p>

        {countdown ? (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {[
              { val: countdown.days, label: t('home.days') },
              { val: countdown.hours, label: t('home.hours') },
              { val: countdown.mins, label: t('home.mins') },
              { val: countdown.secs, label: t('home.secs') },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-forest-deep/80 py-2.5 border border-cream/10"
              >
                <div className="text-xl font-extrabold tabular-nums text-amber">
                  {String(item.val).padStart(2, '0')}
                </div>
                <div className="text-[11px] font-medium text-cream-muted">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 font-serif text-lg italic text-amber">
            {t('home.eventStarted')}
          </p>
        )}
      </section>

      {/* Gradient CTA Banner */}
      <section className="rounded-3xl bg-cta-gradient p-5 text-forest-deep shadow-lg">
        <h2 className="text-xl font-extrabold">{EVENT.heading}</h2>
        <p className="mt-1 text-sm font-medium text-forest-deep/90">
          {EVENT.tagline}
        </p>
        <Link
          to="/rsvp"
          className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-forest-deep px-6 py-3 text-sm font-bold text-cream shadow transition hover:bg-forest active:scale-95"
        >
          <span>{t('home.ctaButton')}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
