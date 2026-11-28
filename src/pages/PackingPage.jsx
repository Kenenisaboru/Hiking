import { Check } from 'lucide-react';
import { useChecklist } from '../hooks/useChecklist';
import { useI18n } from '../i18n/I18nContext';
import { LoadingState, ErrorState } from '../components/StatusFeedback';

export default function PackingPage() {
  const { t, lang } = useI18n();
  const { items, loading, error, reload, toggleItem } = useChecklist();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const doneCount = items.filter((i) => i.checked).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  return (
    <div className="space-y-5 animate-fade-up">
      <header>
        <h1 className="text-2xl font-extrabold text-cream">{t('packing.title')}</h1>
        <p className="mt-1 text-sm text-cream-muted">{t('packing.subtitle')}</p>
      </header>

      <div className="rounded-2xl border border-cream/15 bg-forest-light/70 p-4">
        <div className="flex items-center justify-between text-xs font-bold text-amber">
          <span>{t('packing.progress', { done: doneCount, total: items.length })}</span>
          <span>{pct}%</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-forest-deep">
          <div
            className="h-full rounded-full bg-cta-gradient transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <ul className="space-y-2.5">
        {items.map((item) => {
          const label = lang === 'am' && item.labelAm ? item.labelAm : item.label;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                role="checkbox"
                aria-checked={item.checked}
                className={`flex min-h-[54px] w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                  item.checked
                    ? 'border-amber/40 bg-amber/10 text-cream-muted line-through'
                    : 'border-cream/15 bg-forest-light/70 text-cream hover:border-amber/40'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                    item.checked
                      ? 'border-amber bg-amber text-forest-deep'
                      : 'border-cream/40 bg-forest-deep/60'
                  }`}
                >
                  {item.checked && <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />}
                </span>
                <span className="text-sm font-medium">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
