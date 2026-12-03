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
  CreditCard,
  CheckSquare,
  ThermometerSnowflake,
  Navigation,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import { EVENT } from '../config/event';
import { PAYMENT_CONFIG } from '../config/payment';
import { useI18n } from '../i18n/I18nContext';
import { useRsvps } from '../hooks/useRsvps';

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
  const { rsvps, myRsvp } = useRsvps();
  const [countdown, setCountdown] = useState(() => getTimeLeft(EVENT.targetIsoDate));

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(getTimeLeft(EVENT.targetIsoDate));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const goingHeadcount = rsvps
    .filter((r) => r.status === 'going')
    .reduce((sum, r) => sum + 1 + (Number(r.guests) || 0), 0);

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 4th Year Highlighted Badge */}
      <section className="flex justify-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber/50 bg-surface px-4 py-1.5 shadow-md backdrop-blur-md">
          <GraduationCap className="h-4 w-4 text-amber shrink-0 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber">
            {t('home.badge')}
          </span>
        </div>
      </section>

      {/* Hero Card */}
      <section className="overflow-hidden rounded-3xl border border-glass bg-surface shadow-2xl backdrop-blur-sm">
        <div className="relative h-60 w-full sm:h-72">
          <img
            src={EVENT.heroImage}
            alt={`Scenic view of ${EVENT.destination} for ${EVENT.title}`}
            className="h-full w-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-hero-overlay" />

          <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-coral/60 bg-night/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-coral backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {EVENT.pillBadge}
            </span>

            {goingHeadcount > 0 && (
              <Link
                to="/rsvp"
                className="inline-flex items-center gap-1.5 rounded-full border border-glass bg-night/80 px-3 py-1 text-xs font-bold text-cream backdrop-blur-md transition hover:border-amber"
              >
                <span className="h-2 w-2 rounded-full bg-mint animate-pulse motion-reduce:animate-none" />
                <span>{goingHeadcount} {t('going.totalGoing')}</span>
              </Link>
            )}
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-night/80 px-3 py-1 text-xs font-semibold text-cream backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 text-amber shrink-0" aria-hidden="true" />
              {t('home.destinationLabel')}: {EVENT.destination}
            </span>
            {myRsvp && (
              <Link
                to="/rsvp"
                className="inline-flex items-center gap-1 rounded-full border border-amber/50 bg-amber/20 px-2.5 py-1 text-[11px] font-bold text-amber backdrop-blur-sm"
              >
                You: {t(`rsvp.statuses.${myRsvp.status}`)}
              </Link>
            )}
          </div>
        </div>

        <div className="space-y-3 p-5">
          <h1 className="text-2xl font-extrabold tracking-tight text-cream sm:text-3xl">
            {EVENT.title}
          </h1>

          {/* Second line in amber to flame gradient text */}
          <p className="font-serif text-base italic bg-title-gradient bg-clip-text text-transparent sm:text-lg leading-relaxed">
            "{t('home.emotionalLine')}"
          </p>

          <p className="font-serif text-sm italic text-amber">{EVENT.tagline}</p>
          <p className="text-sm leading-relaxed text-lavender">{EVENT.intro}</p>

          <div className="pt-2 flex items-center justify-between gap-3 border-t border-glass">
            <p className="text-xs font-semibold text-amber">
              {EVENT.highlight}
            </p>
            <Link
              to="/about"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-flame hover:text-amber hover:underline underline-offset-4"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('home.readStoryBtn')}</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Small Stats Row */}
      <section
        aria-label="Trip overview stats"
        className="grid grid-cols-4 gap-2 rounded-2xl border border-glass bg-surface p-3 text-center shadow-sm backdrop-blur-sm"
      >
        <div className="border-r border-glass pr-1">
          <p className="text-sm font-extrabold text-amber">1 Class</p>
          <p className="text-[10px] text-lavender uppercase font-semibold">{t('home.stats.class')}</p>
        </div>
        <div className="border-r border-glass pr-1">
          <p className="text-sm font-extrabold text-amber">1 Journey</p>
          <p className="text-[10px] text-lavender uppercase font-semibold">{t('home.stats.journey')}</p>
        </div>
        <div className="border-r border-glass pr-1">
          <p className="text-sm font-extrabold text-flame">Last Year</p>
          <p className="text-[10px] text-lavender uppercase font-semibold">{t('home.stats.year')}</p>
        </div>
        <div>
          <p className="text-sm font-extrabold text-coral">Endless</p>
          <p className="text-[10px] text-lavender uppercase font-semibold truncate">{t('home.stats.memories')}</p>
        </div>
      </section>

      {/* Recommended RSVP and payment journey */}
      <section
        aria-labelledby="next-steps-title"
        className="space-y-3 rounded-3xl border border-glass bg-surface p-4 shadow-lg backdrop-blur-sm"
      >
        <div>
          <h2 id="next-steps-title" className="text-sm font-extrabold text-cream">
            Your next steps
          </h2>
          <p className="mt-1 text-xs text-lavender">
            Reserve your place first, then complete your contribution.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Link
            to="/rsvp"
            className="group flex min-h-[64px] items-center gap-3 rounded-2xl bg-cta-gradient px-4 py-3 text-left text-night shadow-lg transition hover:brightness-105 active:scale-[0.98]"
          >
            <CheckSquare className="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold uppercase tracking-wider opacity-85">Step 1 · RSVP</span>
              <span className="mt-0.5 block text-sm font-extrabold">{t('home.rsvpQuickBtn')}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
          <Link
            to="/pay"
            className="group flex min-h-[64px] items-center gap-3 rounded-2xl border border-amber/40 bg-night/50 px-4 py-3 text-left text-cream shadow-md transition hover:border-amber hover:bg-amber/10 active:scale-[0.98]"
          >
            <CreditCard className="h-5 w-5 shrink-0 text-amber transition-transform group-hover:scale-110" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-amber">Step 2 · Contribution</span>
              <span className="mt-0.5 block text-sm font-extrabold">{t('home.payQuickBtn')}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Activity Icon Row */}
      <section aria-label="Event activities" className="grid grid-cols-5 gap-2">
        {EVENT.activities.map((act) => {
          const Icon = ACTIVITY_ICONS[act.icon] || Flame;
          return (
            <Link
              key={act.id}
              to="/about"
              className="group flex flex-col items-center gap-1.5 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber/50 bg-surface text-amber shadow-sm backdrop-blur-sm transition group-hover:scale-105 group-hover:bg-amber group-hover:text-night">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-medium leading-tight text-lavender group-hover:text-cream">
                {t(act.labelKey)}
              </span>
            </Link>
          );
        })}
      </section>

      {/* Dashed-Border Glass Info Cards */}
      <section aria-label="Event key details" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-dashed border-amber/40 bg-surface p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{t('home.dateLabel')}</span>
          </div>
          <p className="mt-1.5 font-serif text-base italic text-cream">
            {EVENT.ethiopianDate}
          </p>
          <p className="font-serif text-sm italic text-lavender">
            {EVENT.gregorianDate}
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-amber/40 bg-surface p-4 backdrop-blur-sm">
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
          className="rounded-2xl border border-dashed border-amber/40 bg-surface p-4 backdrop-blur-sm transition hover:border-amber"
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

      {/* Meeting Point & Night Weather Tip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-dashed border-amber/40 bg-surface p-3.5 backdrop-blur-sm">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber/15 text-amber">
            <Navigation className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber">Meeting Point</p>
            <p className="mt-0.5 text-xs leading-relaxed text-lavender">{EVENT.meetingPoint}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-dashed border-amber/40 bg-surface p-3.5 backdrop-blur-sm">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-flame/15 text-flame">
            <ThermometerSnowflake className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-flame">Night Weather Tip</p>
            <p className="mt-0.5 text-xs leading-relaxed text-lavender">{EVENT.weatherTip}</p>
          </div>
        </div>
      </section>

      {/* Live Countdown */}
      <section
        aria-label={t('home.countdownTitle')}
        className="rounded-3xl border border-glass bg-surface p-4 text-center shadow-lg backdrop-blur-sm"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-amber">
          {t('home.countdownTitle')}
        </p>
        <p className="mt-0.5 text-xs text-lavender">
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
                className="rounded-2xl border border-glass bg-night/75 py-3 shadow-inner"
              >
                <div className="text-2xl font-extrabold tabular-nums bg-countdown-gradient bg-clip-text text-transparent">
                  {String(item.val).padStart(2, '0')}
                </div>
                <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-lavender">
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
      <section className="rounded-3xl bg-cta-gradient p-5 text-night shadow-xl">
        <h2 className="text-xl font-extrabold">{EVENT.heading}</h2>
        <p className="mt-1 text-sm font-semibold text-night/90">{EVENT.tagline}</p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-night/20 bg-night/10 px-3 py-2">
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-bold">Contribution</span>
          <span className="text-sm font-extrabold">
            {PAYMENT_CONFIG.feePerStudent} {PAYMENT_CONFIG.currency}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link
            to="/rsvp"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-night px-6 py-2.5 text-sm font-bold text-cream shadow-md transition hover:bg-purple active:scale-95"
          >
            <span>{t('home.ctaButton')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/about"
            className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-night/30 bg-night/10 px-4 py-2.5 text-xs font-extrabold text-night hover:bg-night/20"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Read Story &amp; Details</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
