import {
  Bus,
  Mountain,
  Tent,
  Utensils,
  Flame,
  Music,
  Moon,
  Sunrise,
} from 'lucide-react';
import { EVENT } from '../config/event';
import { useI18n } from '../i18n/I18nContext';

const ICONS = {
  Bus,
  Mountain,
  Tent,
  Utensils,
  Flame,
  Music,
  Moon,
  Sunrise,
};

export default function SchedulePage() {
  const { t } = useI18n();

  return (
    <div className="space-y-5 animate-fade-up">
      <header>
        <h1 className="text-2xl font-extrabold text-cream">{t('schedule.title')}</h1>
        <p className="mt-1 text-sm text-cream-muted">{t('schedule.subtitle')}</p>
      </header>

      <ol className="relative space-y-4 border-l-2 border-amber/35 pl-6 ml-3">
        {EVENT.schedule.map((item) => {
          const Icon = ICONS[item.icon] || Flame;
          return (
            <li key={item.id} className="relative">
              <span className="absolute -left-[35px] top-1 flex h-8 w-8 items-center justify-center rounded-full border border-amber bg-forest text-amber shadow">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="rounded-2xl border border-cream/15 bg-forest-light/70 p-4">
                <span className="font-serif text-sm italic text-amber">
                  {item.time}
                </span>
                <h2 className="mt-0.5 text-base font-bold text-cream">
                  {t(item.titleKey)}
                </h2>
                <p className="mt-1 text-sm text-cream-muted">{t(item.descKey)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
