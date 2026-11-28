import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';

export default function UpdatePrompt() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [updateFn, setUpdateFn] = useState(null);

  useEffect(() => {
    const updateSW = registerSW({
      onNeedRefresh() {
        setUpdateFn(() => () => updateSW(true));
        setNeedRefresh(true);
      },
    });
  }, []);

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-0 right-0 z-50 mx-auto max-w-lg px-4"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber/60 bg-forest-deep/95 px-4 py-3 text-sm shadow-2xl backdrop-blur-md">
        <span className="font-semibold text-cream">New trip update ready</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateFn && updateFn()}
            className="inline-flex items-center gap-1.5 rounded-full bg-cta-gradient px-3.5 py-1.5 text-xs font-extrabold text-forest-deep"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reload</span>
          </button>
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            aria-label="Dismiss update"
            className="rounded-full p-1 text-cream-muted hover:text-cream"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
