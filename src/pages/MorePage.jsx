import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  Backpack,
  BarChart3,
  Image as ImageIcon,
  Phone,
  MessageCircle,
  Send,
  MapPin,
  CalendarPlus,
  Share2,
  Languages,
  Check,
  ShieldAlert,
  ShieldCheck,
  Plus,
  Trash2,
  ImagePlus,
  X,
  Camera,
  ChevronDown,
} from 'lucide-react';
import { EVENT } from '../config/event';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import { useChecklist } from '../hooks/useChecklist';
import { usePolls } from '../hooks/usePolls';
import { usePhotos } from '../hooks/usePhotos';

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

function compressImage(file, maxWidth = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', quality));
      };
      img.onerror = () => reject(new Error('Could not read image'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Could not load file'));
    reader.readAsDataURL(file);
  });
}

export default function MorePage() {
  const { t, lang, setLang } = useI18n();
  const { showToast } = useToast();

  // Sub-accordions for nested tools
  const [activeTab, setActiveTab] = useState(null); // 'schedule' | 'packing' | 'polls' | 'gallery' | null

  // Checklist hook
  const { items, toggleItem, addItem, deleteItem } = useChecklist();
  const [newItem, setNewItem] = useState('');

  // Polls hook
  const { polls, userVotes, castVote } = usePolls();

  // Gallery hook
  const { photos, uploadPhoto, deletePhoto, uploading } = usePhotos();
  const galleryInputRef = useRef(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [activePhotoModal, setActivePhotoModal] = useState(null);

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
        // Fallback
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      showToast(t('more.copied'));
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore
    }
  };

  const handleAddChecklist = async (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    try {
      await addItem(newItem);
      setNewItem('');
      showToast('Added to packing list');
    } catch {
      showToast('Error adding item', 'error');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      await uploadPhoto({ url: compressed, caption: photoCaption });
      setPhotoCaption('');
      showToast('Photo added to trip gallery');
    } catch {
      showToast('Photo upload failed', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const toggleSection = (id) => {
    setActiveTab((curr) => (curr === id ? null : id));
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold text-lavender sm:text-3xl">{t('more.title')}</h1>
        <p className="text-sm text-cream-muted">{t('more.subtitle')}</p>
      </header>

      {/* EMBEDDED TRIP TOOLS ACCORDION */}
      <section className="space-y-3">
        {/* 1. Schedule Timeline */}
        <div className="rounded-3xl border border-cream/15 bg-forest-light/75 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('schedule')}
            className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-forest-light"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lavender/15 text-lavender">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold text-cream">{t('schedule.title')}</p>
                <p className="text-xs text-cream-muted">{t('schedule.subtitle')}</p>
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 text-amber transition-transform duration-200 ${
                activeTab === 'schedule' ? 'rotate-180' : ''
              }`}
            />
          </button>
          {activeTab === 'schedule' && (
            <div className="border-t border-cream/10 p-4 space-y-3">
              <ol className="relative space-y-4 border-l-2 border-amber/35 pl-6 ml-3">
                {EVENT.schedule.map((item) => (
                  <li key={item.id} className="relative">
                    <span className="absolute -left-[35px] top-1 flex h-8 w-8 items-center justify-center rounded-full border border-amber bg-forest text-amber text-xs font-bold">
                      •
                    </span>
                    <div className="rounded-2xl border border-cream/15 bg-forest-deep/80 p-3.5">
                      <span className="font-serif text-xs italic text-amber">{item.time}</span>
                      <h3 className="text-sm font-bold text-cream">{t(item.titleKey)}</h3>
                      <p className="mt-0.5 text-xs text-cream-muted">{t(item.descKey)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* 2. Packing Checklist */}
        <div className="rounded-3xl border border-cream/15 bg-forest-light/75 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('packing')}
            className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-forest-light"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber/15 text-amber">
                <Backpack className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold text-cream">{t('packing.title')}</p>
                <p className="text-xs text-cream-muted">
                  {items.filter((i) => i.checked).length} of {items.length} items packed
                </p>
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 text-amber transition-transform duration-200 ${
                activeTab === 'packing' ? 'rotate-180' : ''
              }`}
            />
          </button>
          {activeTab === 'packing' && (
            <div className="border-t border-cream/10 p-4 space-y-3">
              <form onSubmit={handleAddChecklist} className="flex gap-2">
                <input
                  type="text"
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  placeholder="Add item..."
                  className="flex-1 rounded-xl border border-cream/20 bg-forest-deep/85 px-3 py-2 text-xs text-cream focus:border-amber focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-amber px-3 py-2 text-forest-deep font-bold"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
              <ul className="space-y-2">
                {items.map((item) => {
                  const label = lang === 'am' && item.labelAm ? item.labelAm : item.label;
                  return (
                    <li key={item.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className={`flex flex-1 items-center gap-2.5 rounded-xl border p-2.5 text-xs text-left ${
                          item.checked
                            ? 'border-amber/30 bg-amber/10 text-cream-muted line-through'
                            : 'border-cream/15 bg-forest-deep/60 text-cream'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            item.checked ? 'border-amber bg-amber text-forest-deep' : 'border-cream/30'
                          }`}
                        >
                          {item.checked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span className="truncate">{label}</span>
                      </button>
                      {item.custom && (
                        <button
                          type="button"
                          onClick={() => deleteItem(item.id)}
                          className="rounded-xl p-2 text-cream-muted hover:text-orange"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* 3. Class Polls */}
        <div className="rounded-3xl border border-cream/15 bg-forest-light/75 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('polls')}
            className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-forest-light"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint/15 text-mint">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold text-cream">{t('polls.title')}</p>
                <p className="text-xs text-cream-muted">{t('polls.subtitle')}</p>
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 text-amber transition-transform duration-200 ${
                activeTab === 'polls' ? 'rotate-180' : ''
              }`}
            />
          </button>
          {activeTab === 'polls' && (
            <div className="border-t border-cream/10 p-4 space-y-4">
              {polls.map((poll) => {
                const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
                const selectedOptionId = userVotes[poll.id];
                const question = lang === 'am' && poll.questionAm ? poll.questionAm : poll.question;
                return (
                  <div key={poll.id} className="space-y-2">
                    <p className="text-xs font-bold text-cream">{question}</p>
                    <div className="space-y-1.5">
                      {poll.options.map((opt) => {
                        const pct = totalVotes ? Math.round((opt.votes / totalVotes) * 100) : 0;
                        const isSelected = selectedOptionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              castVote(poll.id, opt.id);
                              showToast(t('polls.voted'));
                            }}
                            className={`relative w-full overflow-hidden rounded-xl border p-2.5 text-left text-xs ${
                              isSelected ? 'border-amber bg-forest-deep' : 'border-cream/15 bg-forest-deep/60'
                            }`}
                          >
                            <div
                              className="absolute inset-y-0 left-0 bg-results-gradient"
                              style={{ width: `${pct}%` }}
                            />
                            <div className="relative flex justify-between gap-2 font-medium">
                              <span className="text-cream">{opt.label}</span>
                              <span className="font-bold text-amber">{pct}% ({opt.votes})</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Trip Gallery */}
        <div className="rounded-3xl border border-cream/15 bg-forest-light/75 overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('gallery')}
            className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-forest-light"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber/15 text-amber">
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-bold text-cream">{t('gallery.title')}</p>
                <p className="text-xs text-cream-muted">{photos.length} memories shared</p>
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 text-amber transition-transform duration-200 ${
                activeTab === 'gallery' ? 'rotate-180' : ''
              }`}
            />
          </button>
          {activeTab === 'gallery' && (
            <div className="border-t border-cream/10 p-4 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Short caption..."
                  className="flex-1 rounded-xl border border-cream/20 bg-forest-deep/85 px-3 py-2 text-xs text-cream focus:border-amber focus:outline-none"
                />
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => galleryInputRef.current?.click()}
                  className="rounded-xl bg-cta-gradient px-3 py-2 text-xs font-bold text-forest-deep"
                >
                  <ImagePlus className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    onClick={() => setActivePhotoModal(photo)}
                    className="cursor-pointer overflow-hidden rounded-xl border border-cream/15 bg-forest-deep"
                  >
                    <img src={photo.url} alt="" className="h-28 w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* QUICK COMMUNICATIONS & LINKS */}
      <section className="space-y-2.5">
        <a
          href={`tel:+${EVENT.contactDigits}`}
          className="flex min-h-[52px] items-center gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 px-4 py-3 text-sm font-semibold text-cream hover:border-amber/50"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber/50 bg-forest-deep text-amber">
            <Phone className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{t('more.call')}</span>
        </a>

        <a
          href={`https://wa.me/${EVENT.contactDigits}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[52px] items-center gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 px-4 py-3 text-sm font-semibold text-cream hover:border-amber/50"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber/50 bg-forest-deep text-amber">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{t('more.whatsapp')}</span>
        </a>

        <a
          href={`https://t.me/+${EVENT.contactDigits}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[52px] items-center gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 px-4 py-3 text-sm font-semibold text-cream hover:border-amber/50"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber/50 bg-forest-deep text-amber">
            <Send className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{t('more.telegram')}</span>
        </a>

        <a
          href={EVENT.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[52px] items-center gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 px-4 py-3 text-sm font-semibold text-cream hover:border-amber/50"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber/50 bg-forest-deep text-amber">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{t('more.maps')}</span>
        </a>

        <button
          type="button"
          onClick={downloadIcs}
          className="flex min-h-[52px] w-full items-center gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 px-4 py-3 text-left text-sm font-semibold text-cream hover:border-amber/50"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber/50 bg-forest-deep text-amber">
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{t('more.calendar')}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="flex min-h-[52px] w-full items-center justify-between gap-3.5 rounded-2xl border border-cream/15 bg-forest-light/70 px-4 py-3 text-left text-sm font-semibold text-cream hover:border-amber/50"
        >
          <span className="flex items-center gap-3.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber/50 bg-forest-deep text-amber">
              {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
            </span>
            <span>{copied ? t('more.copied') : t('more.share')}</span>
          </span>
        </button>
      </section>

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
              className={`min-h-[46px] rounded-xl border text-sm font-bold transition ${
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

      {/* Organizer Admin Dashboard Link */}
      <div className="pt-2 text-center">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber/80 hover:text-amber underline underline-offset-4"
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Organizer / Admin Verification Portal</span>
        </Link>
      </div>

      {/* Photo Modal */}
      {activePhotoModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePhotoModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-cream/20 bg-forest-deep shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setActivePhotoModal(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-night/60 p-2 text-cream"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={activePhotoModal.url}
              alt=""
              className="max-h-[75dvh] w-full object-contain bg-night"
            />
            <div className="flex items-center justify-between p-3 text-xs text-cream">
              <span>{activePhotoModal.caption || 'Trip Photo'}</span>
              {activePhotoModal.custom && (
                <button
                  type="button"
                  onClick={() => {
                    deletePhoto(activePhotoModal.id);
                    setActivePhotoModal(null);
                    showToast('Photo removed');
                  }}
                  className="text-orange hover:underline"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
