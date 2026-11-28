import { useState } from 'react';
import { Link } from 'react-router-dom';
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
  Users,
  HeartHandshake,
  GraduationCap,
  Image as ImageIcon,
  ArrowRight,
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
  const { t, lang } = useI18n();
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (idx) => {
    setOpenFaq((curr) => (curr === idx ? null : idx));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <header className="space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-coral/40 bg-coral/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-coral">
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('about.storyBadge')}</span>
        </div>
        <h1 className="text-2xl font-extrabold text-cream sm:text-3xl">{t('about.title')}</h1>
        <p className="text-sm text-cream-muted">{t('about.subtitle')}</p>
      </header>

      {/* ==================== 1. OUR STORY (AT THE TOP) ==================== */}
      <section className="relative overflow-hidden rounded-3xl border border-dashed border-amber/40 bg-surface p-6 shadow-2xl space-y-4">
        {/* Soft campfire background glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 h-44 w-72 rounded-full bg-closing-glow blur-2xl"
        />

        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral/20 text-coral">
              <Flame className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-extrabold text-cream sm:text-2xl">
              {t('about.storySectionTitle')}
            </h2>
          </div>

          <div className="space-y-3 text-sm leading-relaxed text-cream/90 font-normal">
            <p className="first-letter:text-2xl first-letter:font-bold first-letter:text-amber first-letter:mr-0.5">
              {ABOUT_TRIP.story.p1}
            </p>
            <p>
              {ABOUT_TRIP.story.p2}
            </p>
            <p className="border-l-2 border-amber/70 pl-3.5 text-amber-soft font-medium italic">
              {ABOUT_TRIP.story.p3}
            </p>
          </div>

          {/* Large Amber Closing Line with Campfire Glow */}
          <div className="pt-3 pb-1 text-center">
            <p className="font-serif text-xl sm:text-2xl font-extrabold italic bg-title-gradient bg-clip-text text-transparent tracking-wide">
              "{t('about.closingLine')}"
            </p>
          </div>
        </div>
      </section>

      {/* ==================== 2. WHO IS INVITED CARD ==================== */}
      <section className="rounded-3xl border border-cream/15 bg-forest-light/75 p-5 shadow-lg">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber/40 bg-forest-deep text-amber shadow-sm">
            <Users className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber">
              {t('about.whoIsInvitedTitle')}
            </p>
            <p className="text-base font-extrabold text-cream mt-0.5">
              {t('about.whoIsInvitedText')}
            </p>
            <p className="text-xs text-cream-muted mt-1 leading-relaxed">
              {ABOUT_TRIP.story.whoIsInvitedSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* ==================== 3. WHY THIS TRIP MATTERS ROW ==================== */}
      <section className="space-y-3">
        <h3 className="text-base font-extrabold text-cream flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-amber" aria-hidden="true" />
          <span>{t('about.whyMattersTitle')}</span>
        </h3>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-2xl border border-cream/15 bg-forest-light/70 p-4 transition hover:border-amber/40">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber/15 text-amber mb-2.5">
              <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-cream">{t('about.whyMatters1')}</p>
            <p className="mt-1 text-xs text-cream-muted leading-relaxed">{t('about.whyMatters1Desc')}</p>
          </div>

          <div className="rounded-2xl border border-cream/15 bg-forest-light/70 p-4 transition hover:border-amber/40">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange/15 text-orange mb-2.5">
              <HeartHandshake className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-cream">{t('about.whyMatters2')}</p>
            <p className="mt-1 text-xs text-cream-muted leading-relaxed">{t('about.whyMatters2Desc')}</p>
          </div>

          <div className="rounded-2xl border border-cream/15 bg-forest-light/70 p-4 transition hover:border-amber/40">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber/15 text-amber mb-2.5">
              <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-cream">{t('about.whyMatters3')}</p>
            <p className="mt-1 text-xs text-cream-muted leading-relaxed">{t('about.whyMatters3Desc')}</p>
          </div>
        </div>
      </section>

      {/* ==================== 4. MEMORY WALL TEASER ==================== */}
      <section className="rounded-3xl border border-dashed border-amber/50 bg-forest-light/75 p-5 shadow-md">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber/15 text-amber">
              <ImageIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber">
                {t('about.memoryWallTitle')}
              </p>
              <p className="text-sm font-extrabold text-cream">
                {t('about.memoryWallText')}
              </p>
            </div>
          </div>
          <Link
            to="/more"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cta-gradient px-3.5 py-2 text-xs font-extrabold text-forest-deep shadow transition hover:brightness-105 active:scale-95"
          >
            <span>{t('about.memoryWallAction')}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ==================== 5. WHAT TO EXPECT ==================== */}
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
        <div className="rounded-3xl border border-mint/30 bg-forest-light/75 p-5 shadow-md space-y-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-mint">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t('about.includedTitle')}</span>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-cream/90">
            {ABOUT_TRIP.included.map((inc, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-mint shrink-0" />
                <span>{inc}</span>
              </li>
            ))}
          </ul>
        </div>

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
