import { Download, X } from 'lucide-react';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { useI18n } from '../i18n/I18nContext';

export default function InstallBanner() {
  const { canShowInstall, showIosGuide, setShowIosGuide, promptInstall } = useInstallPrompt();
  const { t } = useI18n();

  if (!canShowInstall && !showIosGuide) return null;

  return (
    <>
      {canShowInstall && (
        <button
          type="button"
          onClick={promptInstall}
          aria-label={t('common.installApp')}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber/50 bg-surface px-3 py-1.5 text-xs font-semibold text-amber shadow-sm backdrop-blur-sm transition hover:bg-amber hover:text-night active:scale-95 min-h-[36px]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('common.installApp')}</span>
        </button>
      )}

      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-night/80 p-4 backdrop-blur-sm sm:items-center"
        >
          <div className="w-full max-w-sm rounded-2xl border border-dashed border-amber/50 bg-night p-5 text-cream shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h2 id="ios-install-title" className="text-base font-bold text-amber">
                {t('common.iosInstallTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                aria-label={t('common.close')}
                className="rounded-full p-1.5 text-lavender hover:bg-surface hover:text-cream"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-lavender">
              {t('common.iosInstallSteps')}
            </p>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-4 w-full rounded-full bg-cta-gradient py-2.5 text-sm font-extrabold text-night"
            >
              {t('common.close')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
