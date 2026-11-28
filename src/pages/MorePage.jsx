import { useState } from 'react';
import {
  Phone,
  MessageCircle,
  Send,
  MapPin,
  CalendarPlus,
  Share2,
  Languages,
  Check,
  ShieldAlert,
} from 'lucide-react';
import { EVENT } from '../config/event';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';

function downloadIcs() {
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Information Science//Hiking & Campfire Night//EN',
    'BEGIN:VEVENT',
    `UID:hiking-campfire-harar-2026@isc`,
    'DTSTAMP:20261128T000000Z',
    'DTSTART:20261212T050000Z',
    'DTEND:20261213T130000Z',
    `SUMMARY:${EVENT.title} - ${EVENT.destination}`,
    `DESCRIPTION:${EVENT.tagline} (${EVENT.ethiopianDate})`,
    `LOCATION:${EVENT.destination}, Ethiopia`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hiking-campfire-harar.ics';
  a.click();
  URL.revokeObjectURL(url);
}

export default function MorePage() {
  const { t, lang, setLang } = useI18n();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareData = {
      title: EVENT.title,
      text: `${EVENT.title} in ${EVENT.destination} — ${EVENT.tagline}`,
      url: window.location.origin,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard below
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      showToast(t('more.copied'));
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard errors
    }
  };

  const actions = [
    {
      label: t('more.call'),
      icon: Phone,
      href: `tel:+${EVENT.contactDigits}`,
    },
    {
      label: t('more.whatsapp'),
      icon: MessageCircle,
      href: `https://wa.me/${EVENT.contactDigits}`,
      external: true,
    },
    {
      label: t('more.telegram'),
      icon: Send,
      href: `https://t.me/+${EVENT.contactDigits}`,
      external: true,
    },
    {
      label: t('more.maps'),
      icon: MapPin,
      href: EVENT.mapsUrl,
      external: true,
    },
  ];

  return (
    <div className="space-y-5 animate-fade-up">
      <header>
        <h1 className="text-2xl font-extrabold text-cream">{t('more.title')}</h1>
        <p className="mt-1 text-sm text-cream-muted">{t('more.subtitle')}</p>
      </header>

      <div className="space-y-2.5">
        {actions.map(({ label, icon: Icon, href, external }) => (
          <a
            key={label}
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="flex min-h-[54px] items-center gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 px-4 py-3 text-sm font-semibold text-cream transition hover:border-amber/50"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber/50 bg-forest-deep text-amber">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>{label}</span>
          </a>
        ))}

        <button
          type="button"
          onClick={downloadIcs}
          className="flex min-h-[54px] w-full items-center gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 px-4 py-3 text-left text-sm font-semibold text-cream transition hover:border-amber/50"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber/50 bg-forest-deep text-amber">
            <CalendarPlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>{t('more.calendar')}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex min-h-[54px] w-full items-center justify-between gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 px-4 py-3 text-left text-sm font-semibold text-cream transition hover:border-amber/50"
        >
          <span className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber/50 bg-forest-deep text-amber">
              {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Share2 className="h-5 w-5" aria-hidden="true" />}
            </span>
            <span>{copied ? t('more.copied') : t('more.share')}</span>
          </span>
        </button>
      </div>

      {/* Offline Emergency Contacts */}
      <section className="rounded-3xl border border-dashed border-orange/50 bg-forest-light/70 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          <span>Offline Emergency &amp; First Aid</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${EVENT.emergency.organizerPhone.replace(/[^+\d]/g, '')}`}
            className="flex flex-col rounded-xl border border-cream/15 bg-forest-deep/75 p-3 transition hover:border-amber"
          >
            <span className="text-[11px] font-semibold text-cream-muted">
              {EVENT.emergency.organizerLabel}
            </span>
            <span className="mt-0.5 text-sm font-bold text-amber">
              {EVENT.emergency.organizerPhone}
            </span>
          </a>
          <a
            href={`tel:${EVENT.emergency.redCrossPhone}`}
            className="flex flex-col rounded-xl border border-cream/15 bg-forest-deep/75 p-3 transition hover:border-orange"
          >
            <span className="text-[11px] font-semibold text-cream-muted">
              {EVENT.emergency.redCrossLabel}
            </span>
            <span className="mt-0.5 text-sm font-bold text-orange">
              Call {EVENT.emergency.redCrossPhone}
            </span>
          </a>
        </div>
      </section>

      {/* Language Toggle */}
      <section className="rounded-3xl border border-dashed border-amber/45 bg-forest-light/70 p-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber">
          <Languages className="h-4 w-4" aria-hidden="true" />
          <span>{t('more.language')}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {[
            { code: 'en', label: t('more.langEn') },
            { code: 'am', label: t('more.langAm') },
          ].map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              aria-pressed={lang === item.code}
              className={`min-h-[48px] rounded-xl border text-sm font-bold transition ${
                lang === item.code
                  ? 'border-amber bg-amber text-forest-deep'
                  : 'border-cream/20 bg-forest-deep/60 text-cream-muted'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
