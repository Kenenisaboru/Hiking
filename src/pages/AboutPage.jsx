import { useState } from 'react';
import {
  Mountain,
  Footprints,
  Clock,
  Bus,
  Utensils,
  Flame,
  Sunrise,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ChevronDown,
  Phone,
  Sparkles,
} from 'lucide-react';
import { ABOUT_TRIP } from '../config/about';
import { useI18n } from '../i18n/I18nContext';

const ICONS = {
  Mountain,
  Footprints,
  Clock,
  Bus,
  Utensils,
  Flame,
  Sunrise,
};

export default function AboutPage() {
  const { t } = useI18n();
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (idx) => {
    setOpenFaq((curr) => (curr === idx ? null : idx));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <header className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-amber">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('about.storyBadge')}</span>
        </div>
        <h1 className="text-2xl font-extrabold text-cream sm:text-3xl">{t('about.title')}</h1>
        <p className="text-sm text-cream-muted">{t('about.subtitle')}</p>
      </header>

      {/* The Story */}
      <section className="rounded-3xl border border-cream/15 bg-forest-light/75 p-5 shadow-lg space-y-3">
        <h2 className="text-lg font-bold text-amber">{ABOUT_TRIP.story.heading}</h2>
        <p className="text-sm leading-relaxed text-cream/90">{ABOUT_TRIP.story.p1}</p>
        <p className="text-sm leading-relaxed text-cream/90">{ABOUT_TRIP.story.p2}</p>
        <div className="rounded-2xl border border-amber/30 bg-forest-deep/60 p-3 text-xs font-medium text-amber">
          {ABOUT_TRIP.story.audience}
        </div>
      </section>

      {/* What To Expect */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-cream">{t('about.expectTitle')}</h2>
        <div className="grid grid-cols-1 gap-2.5">
          {ABOUT_TRIP.expectations.map((item, idx) => {
            const Icon = ICONS[item.icon] || Mountain;
            return (
              <div
                key={idx}
                className="flex items-start gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 p-4 transition hover:border-amber/40"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber/40 bg-forest-deep text-amber">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber">
                      {item.title}
                    </span>
                    <span className="rounded-full bg-amber/20 px-2 py-0.5 text-[11px] font-bold text-amber-soft">
                      {item.value}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-cream-muted">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* What's Included vs What To Bring */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Included */}
        <div className="rounded-3xl border border-emerald-500/30 bg-forest-light/75 p-5 shadow-md space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-400">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t('about.includedTitle')}</span>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-cream/90">
            {ABOUT_TRIP.included.map((inc, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>{inc}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bring */}
        <div className="rounded-3xl border border-amber/35 bg-forest-light/75 p-5 shadow-md space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-amber">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t('about.bringTitle')}</span>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-cream/90">
            {ABOUT_TRIP.toBring.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Rules and Safety Tips */}
      <section className="rounded-3xl border border-dashed border-orange/45 bg-forest-light/70 p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <span>{t('about.rulesTitle')}</span>
        </div>
        <ul className="space-y-2 text-xs leading-relaxed text-cream-muted">
          {ABOUT_TRIP.rules.map((rule, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="font-bold text-orange">•</span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Committee Contact Cards */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-cream">{t('about.committeeTitle')}</h2>
        <div className="grid grid-cols-1 gap-2.5">
          {ABOUT_TRIP.committee.map((comm, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 rounded-2xl border border-cream/15 bg-forest-light/70 p-4"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber">
                  {comm.role}
                </p>
                <p className="font-bold text-cream">{comm.name}</p>
                <p className="text-xs text-cream-muted">{comm.phone}</p>
              </div>
              <a
                href={`tel:${comm.phone.replace(/[^+\d]/g, '')}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-amber/40 bg-forest-deep px-3.5 py-1.5 text-xs font-bold text-amber hover:bg-amber hover:text-forest-deep"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Call</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-cream">{t('about.faqTitle')}</h2>
        <div className="space-y-2">
          {ABOUT_TRIP.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-cream/15 bg-forest-light/70 transition"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[50px] w-full items-center justify-between gap-3 p-4 text-left text-sm font-semibold text-cream"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-amber transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-cream/10 bg-forest-deep/60 px-4 py-3 text-xs leading-relaxed text-cream-muted">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
