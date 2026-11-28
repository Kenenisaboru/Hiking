import { Loader2, AlertTriangle } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export function LoadingState({ message }) {
  const { t } = useI18n();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-14 text-cream-muted"
    >
      <Loader2 className="h-7 w-7 animate-spin text-amber" aria-hidden="true" />
      <p className="text-sm font-medium">{message || t('common.loading')}</p>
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
