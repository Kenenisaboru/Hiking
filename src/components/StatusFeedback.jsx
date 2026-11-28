import { AlertTriangle } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export function LoadingState({ message }) {
  const { t } = useI18n();
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={message || t('common.loading')}
      className="space-y-4 py-2"
    >
      <div className="h-7 w-44 rounded-xl bg-forest-light/80 animate-pulse" />
      <div className="h-4 w-64 rounded-lg bg-forest-light/60 animate-pulse" />
      <div className="space-y-3 pt-2">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-20 w-full rounded-2xl border border-cream/10 bg-forest-light/70 animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  const { t } = useI18n();
  return (
    <div
      role="alert"
      className="rounded-2xl border border-dashed border-orange/60 bg-forest-light/80 p-5 text-center"
    >
      <AlertTriangle className="mx-auto h-7 w-7 text-orange" aria-hidden="true" />
      <p className="mt-2 text-sm text-cream">{message || t('common.error')}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-full border border-amber/50 px-4 py-2 text-xs font-semibold text-amber hover:bg-amber/10"
        >
          {t('common.retry')}
        </button>
      )}
    </div>
  );
}
