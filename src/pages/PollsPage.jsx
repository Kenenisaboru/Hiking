import { Check } from 'lucide-react';
import { usePolls } from '../hooks/usePolls';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/ToastContext';
import { LoadingState, ErrorState } from '../components/StatusFeedback';

export default function PollsPage() {
  const { t, lang } = useI18n();
  const { showToast } = useToast();
  const { polls, userVotes, loading, error, reload, castVote } = usePolls();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const handleVote = async (pollId, optionId) => {
    await castVote(pollId, optionId);
    showToast(t('polls.voted'));
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <header>
        <h1 className="text-2xl font-extrabold text-cream">{t('polls.title')}</h1>
        <p className="mt-1 text-sm text-cream-muted">{t('polls.subtitle')}</p>
      </header>

      <div className="space-y-4">
        {polls.map((poll) => {
          const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
          const selectedOptionId = userVotes[poll.id];
          const question = lang === 'am' && poll.questionAm ? poll.questionAm : poll.question;

          return (
            <section
              key={poll.id}
              className="rounded-3xl border border-cream/15 bg-forest-light/75 p-4 space-y-3 shadow-lg"
            >
              <h2 className="text-base font-bold text-cream">{question}</h2>
              <div className="space-y-2.5">
                {poll.options.map((option) => {
                  const pct = totalVotes ? Math.round((option.votes / totalVotes) * 100) : 0;
                  const isSelected = selectedOptionId === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleVote(poll.id, option.id)}
                      aria-pressed={isSelected}
                      className={`relative w-full overflow-hidden rounded-2xl border p-3.5 text-left transition min-h-[52px] active:scale-[0.99] ${
                        isSelected
                          ? 'border-amber bg-forest-deep/85'
                          : 'border-cream/15 bg-forest-deep/50 hover:border-amber/40'
                      }`}
                    >
                      <div
                        className="absolute inset-y-0 left-0 bg-results-gradient transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-sm font-semibold text-cream">
                          {isSelected && (
                            <Check className="h-4 w-4 text-amber shrink-0" aria-hidden="true" />
                          )}
                          {option.label}
                        </span>
                        <span className="text-xs font-bold tabular-nums text-amber">
                          {pct}% ({t('polls.votes', { count: option.votes })})
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
