import { RotateCcw, Trash2, X } from 'lucide-react';
import type { TranslationStrings } from '../i18n.ts';
import type { HistoryItem } from '../types.ts';

interface HistoryDrawerProps {
  open: boolean;
  t: TranslationStrings;
  items: HistoryItem[];
  onClose: () => void;
  onSelectUrl: (url: string) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  open,
  t,
  items,
  onClose,
  onSelectUrl,
  onRemoveItem,
  onClearAll,
}: HistoryDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.historyTitle}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-md bg-white h-full border-l border-zinc-200 flex flex-col">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-bold text-zinc-950">{t.historyTitle}</h2>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-medium text-zinc-600 hover:text-rose-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.clearHistory}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeLabel}
              className="p-2 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <p className="text-sm text-zinc-500 py-12 text-center">{t.historyEmpty}</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {items.map((item) => (
                <li key={item.id} className="py-3.5 flex items-start gap-3.5">
                  <div className="w-12 h-16 rounded-md overflow-hidden bg-zinc-200 shrink-0">
                    {item.coverUrl ? (
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-zinc-300" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-zinc-950 line-clamp-2 leading-snug">
                      {item.title}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1 truncate">
                      @{item.authorHandle} · {new Date(item.savedAt).toLocaleDateString()}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectUrl(item.originalUrl);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-800 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Fetch again</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
