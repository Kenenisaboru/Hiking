import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Trash2, X } from 'lucide-react';
import { usePhotos } from '../hooks/usePhotos';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import { LoadingState, ErrorState } from '../components/StatusFeedback';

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

export default function GalleryPage() {
  const { t } = useI18n();
  const { showToast } = useToast();
  const { photos, loading, error, uploading, reload, uploadPhoto, deletePhoto } = usePhotos();
  const inputRef = useRef(null);
  const [caption, setCaption] = useState('');
  const [activePhoto, setActivePhoto] = useState(null);

  useEffect(() => {
    if (!activePhoto) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActivePhoto(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePhoto]);

  if (loading) return <LoadingState />;
  if (error && photos.length === 0) return <ErrorState message={error} onRetry={reload} />;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedUrl = await compressImage(file);
      await uploadPhoto({ url: compressedUrl, caption });
      setCaption('');
      showToast('Photo added to gallery');
    } catch {
      showToast(t('common.error'), 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <header>
        <h1 className="text-2xl font-extrabold text-cream">{t('gallery.title')}</h1>
        <p className="mt-1 text-sm text-cream-muted">{t('gallery.subtitle')}</p>
      </header>

      <div className="space-y-3 rounded-3xl border border-dashed border-amber/45 bg-forest-light/75 p-4">
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={t('gallery.captionPrompt')}
          aria-label={t('gallery.captionPrompt')}
          className="w-full rounded-xl border border-cream/20 bg-forest-deep/85 px-3.5 py-2.5 text-sm text-cream placeholder:text-cream-muted/50 focus:border-amber focus:outline-none"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-cta-gradient px-5 py-3 text-sm font-extrabold text-forest-deep shadow-lg transition active:scale-95 disabled:opacity-60"
        >
          <ImagePlus className="h-5 w-5" aria-hidden="true" />
          <span>{uploading ? t('common.loading') : t('gallery.addPhoto')}</span>
        </button>
      </div>

      {photos.length === 0 ? (
        <div className="rounded-2xl border border-cream/15 bg-forest-light/60 p-8 text-center text-sm text-cream-muted">
          <Camera className="mx-auto mb-2 h-8 w-8 text-amber/70" aria-hidden="true" />
          {t('gallery.empty')}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {photos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActivePhoto(photo)}
              className="group overflow-hidden rounded-2xl border border-cream/15 bg-forest-light/75 text-left transition hover:border-amber/50"
            >
              <img
                src={photo.url}
                alt={photo.caption || 'Hiking & Campfire Night photo'}
                className="h-36 w-full object-cover transition duration-300 group-hover:scale-105"
                loading="lazy"
              />
              {photo.caption && (
                <p className="truncate px-3 py-2 text-xs text-cream-muted">
                  {photo.caption}
                </p>
              )}
            </button>
          ))}
        </div>
      )}

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-cream/20 bg-forest-deep shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label={t('common.close')}
              className="absolute right-3 top-3 z-10 rounded-full bg-night/60 p-2 text-cream hover:bg-night/80"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={activePhoto.url}
              alt={activePhoto.caption || 'Hiking & Campfire Night photo'}
              className="max-h-[75dvh] w-full object-contain bg-night"
            />
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <p className="truncate text-sm text-cream">
                {activePhoto.caption || 'Hiking & Campfire Night'}
              </p>
              {activePhoto.custom && (
                <button
                  type="button"
                  onClick={async () => {
                    await deletePhoto(activePhoto.id);
                    setActivePhoto(null);
                    showToast('Photo removed');
                  }}
                  aria-label="Delete photo"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-orange/50 px-3 py-1 text-xs font-bold text-orange hover:bg-orange/15"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
