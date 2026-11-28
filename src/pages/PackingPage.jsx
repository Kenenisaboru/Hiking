import { useState } from 'react';
import { Check, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useChecklist } from '../hooks/useChecklist';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import { LoadingState, ErrorState } from '../components/StatusFeedback';

export default function PackingPage() {
  const { t, lang } = useI18n();
  const { showToast } = useToast();
  const { items, loading, error, reload, toggleItem, addItem, deleteItem } = useChecklist();
  const [newItem, setNewItem] = useState('');

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const doneCount = items.filter((i) => i.checked).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    try {
      await addItem(newItem);
      setNewItem('');
      showToast('Added to packing list');
    } catch {
      showToast(t('common.error'), 'error');
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <header>
        <h1 className="text-2xl font-extrabold text-cream">{t('packing.title')}</h1>
        <p className="mt-1 text-sm text-cream-muted">{t('packing.subtitle')}</p>
      </header>

      <div className="rounded-2xl border border-cream/15 bg-forest-light/75 p-4">
        <div className="flex items-center justify-between text-xs font-bold text-amber">
          <span>{t('packing.progress', { done: doneCount, total: items.length })}</span>
          <span className="inline-flex items-center gap-1">
            {pct === 100 && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
            {pct}%
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-forest-deep">
          <div
            className="h-full rounded-full bg-cta-gradient transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Add custom item (e.g., Camera)..."
          aria-label="Add custom packing item"
          className="flex-1 rounded-xl border border-cream/20 bg-forest-deep/85 px-4 py-2.5 text-sm text-cream placeholder:text-cream-muted/50 focus:border-amber focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add item"
          className="flex min-h-[44px] items-center justify-center rounded-xl bg-amber px-4 font-bold text-forest-deep transition active:scale-95"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>

      <ul className="space-y-2.5">
        {items.map((item) => {
          const label = lang === 'am' && item.labelAm ? item.labelAm : item.label;
          return (
            <li key={item.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                role="checkbox"
                aria-checked={item.checked}
                className={`flex min-h-[54px] flex-1 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition active:scale-[0.99] ${
                  item.checked
                    ? 'border-amber/40 bg-amber/10 text-cream-muted line-through'
                    : 'border-cream/15 bg-forest-light/75 text-cream hover:border-amber/40'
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
              {item.custom && (
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  aria-label={`Remove ${label}`}
                  className="flex h-[54px] w-11 shrink-0 items-center justify-center rounded-2xl border border-cream/15 bg-forest-light/65 text-cream-muted hover:border-orange/50 hover:text-orange"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
