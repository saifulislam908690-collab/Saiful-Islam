import { type FormEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, ClipboardPaste, Download, Loader2, X } from 'lucide-react';
import { FaqSection } from './components/FaqSection.tsx';
import { Footer } from './components/Footer.tsx';
import { GuideAndFeatures } from './components/GuideAndFeatures.tsx';
import { type DownloaderMode, Header } from './components/Header.tsx';
import { HistoryDrawer } from './components/HistoryDrawer.tsx';
import { ResultCard } from './components/ResultCard.tsx';
import { getTranslations, type LanguageCode } from './i18n.ts';
import type { HistoryItem, ResolvedTikTokMedia } from './types.ts';

const HISTORY_STORAGE_KEY = 'tikdownloader_history_v1';
const LANG_STORAGE_KEY = 'tikdownloader_lang_v1';

function loadStoredHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredLang(): LanguageCode {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'es' || raw === 'fr' || raw === 'de' || raw === 'pt' || raw === 'vi' || raw === 'id' || raw === 'ja') {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

export default function App() {
  const [lang, setLang] = useState<LanguageCode>(loadStoredLang);
  const [mode, setMode] = useState<DownloaderMode>('all');
  const [urlInput, setUrlInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resolvedMedia, setResolvedMedia] = useState<ResolvedTikTokMedia | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(loadStoredHistory);
  const [historyOpen, setHistoryOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const t = getTranslations(lang);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage write errors
    }
  }, [history]);

  const recordHistoryItem = (media: ResolvedTikTokMedia) => {
    setHistory((prev) => {
      const nextItem: HistoryItem = {
        id: media.id,
        originalUrl: media.originalUrl,
        title: media.title,
        authorHandle: media.author.uniqueId,
        authorName: media.author.nickname,
        coverUrl: media.coverUrl,
        kind: media.kind,
        savedAt: Date.now(),
      };
      const filtered = prev.filter((item) => item.id !== media.id);
      return [nextItem, ...filtered].slice(0, 20);
    });
  };

  const fetchMedia = async (targetUrl: string) => {
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setErrorMsg('Please paste a TikTok video or slideshow link first.');
      inputRef.current?.focus();
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        setResolvedMedia(null);
        setErrorMsg(data.error || 'Could not resolve this TikTok link.');
        return;
      }

      const media = data as ResolvedTikTokMedia;
      setResolvedMedia(media);
      recordHistoryItem(media);
    } catch {
      setResolvedMedia(null);
      setErrorMsg('Network error while connecting to resolver service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void fetchMedia(urlInput);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        setUrlInput(text.trim());
        setErrorMsg(null);
        inputRef.current?.focus();
      } else {
        setErrorMsg('Your clipboard is empty. Copy a TikTok link and try again.');
      }
    } catch {
      setErrorMsg('Clipboard access was blocked by your browser. Please paste using Ctrl+V or Cmd+V.');
      inputRef.current?.focus();
    }
  };

  const handleClear = () => {
    setUrlInput('');
    setErrorMsg(null);
    setResolvedMedia(null);
    inputRef.current?.focus();
  };

  const handleRefetchFromHistory = (url: string) => {
    setUrlInput(url);
    void fetchMedia(url);
    const workspace = document.getElementById('downloader-workspace');
    if (workspace) {
      workspace.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const modeTabs: { id: DownloaderMode; label: string }[] = [
    { id: 'all', label: t.tabAll },
    { id: 'video', label: t.tabVideo },
    { id: 'audio', label: t.tabAudio },
    { id: 'slideshow', label: t.tabSlideshow },
  ];

  return (
    <div id="top" className="min-h-screen flex flex-col bg-zinc-50 text-zinc-950">
      <Header
        t={t}
        historyCount={history.length}
        onSelectMode={setMode}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <main className="flex-1">
        {/* Hero & Downloader Workspace */}
        <section
          id="downloader-workspace"
          className="max-w-[1120px] mx-auto px-6 pt-14 pb-16 sm:pt-20 sm:pb-20 scroll-mt-16"
        >
          <div className="max-w-3xl mx-auto text-center">
            <h1
              className="font-display font-extrabold tracking-tight text-zinc-950 text-balance leading-[1.1]"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)' }}
            >
              {t.heroTitle}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-2xl mx-auto">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Mode Segmented Control */}
          <div className="mt-8 flex justify-center">
            <div
              role="tablist"
              aria-label="Download format filter"
              className="inline-flex flex-wrap items-center justify-center gap-1 p-1 bg-zinc-200/75 rounded-lg"
            >
              {modeTabs.map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(tab.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 ${
                      active
                        ? 'bg-white text-zinc-950 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* URL Input Form */}
          <form onSubmit={handleSubmit} className="mt-5 max-w-3xl mx-auto">
            <label htmlFor="tiktok-url-input" className="sr-only">
              TikTok Video or Slideshow URL
            </label>
            <div className="bg-white border border-zinc-300 rounded-xl p-2 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-2 focus-within:border-zinc-950 focus-within:ring-2 focus-within:ring-zinc-950/10 transition-shadow">
              <div className="flex-1 flex items-center min-w-0 px-2">
                <input
                  ref={inputRef}
                  id="tiktok-url-input"
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={t.inputPlaceholder}
                  className="w-full py-2.5 text-sm sm:text-base text-zinc-950 placeholder:text-zinc-400 bg-transparent focus:outline-none min-w-0"
                />

                {urlInput ? (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label={t.clearBtn}
                    className="p-2 text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 rounded-md transition-colors shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePaste}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span>{t.pasteBtn}</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 disabled:bg-rose-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-rose-700"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.resolvingBtn}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{t.downloadBtn}</span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 text-xs text-zinc-500 text-center">{t.supportedHint}</p>
          </form>

          {/* Error Feedback */}
          {errorMsg && (
            <div
              role="alert"
              className="mt-6 max-w-3xl mx-auto bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3.5 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-sm">
                <AlertCircle className="w-4 h-4 text-rose-700 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                aria-label="Dismiss error"
                className="p-1 text-rose-700 hover:text-rose-950 rounded cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Loading Skeleton */}
          {isLoading && (
            <div
              aria-live="polite"
              className="mt-8 max-w-4xl mx-auto bg-white border border-zinc-200 rounded-xl p-6 shadow-sm"
            >
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="w-full max-w-[260px] mx-auto lg:mx-0 aspect-[9/14] rounded-lg bg-zinc-200 animate-pulse shrink-0" />
                <div className="flex-1 space-y-4 py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-zinc-200 animate-pulse" />
                    <div className="space-y-1.5 flex-1 max-w-xs">
                      <div className="h-3.5 bg-zinc-200 rounded animate-pulse w-2/3" />
                      <div className="h-2.5 bg-zinc-100 rounded animate-pulse w-1/2" />
                    </div>
                  </div>
                  <div className="h-5 bg-zinc-200 rounded animate-pulse w-4/5" />
                  <div className="h-5 bg-zinc-100 rounded animate-pulse w-3/5" />
                  <div className="pt-4 space-y-3 border-t border-zinc-100">
                    <div className="h-12 bg-zinc-100 rounded-lg animate-pulse" />
                    <div className="h-12 bg-zinc-100 rounded-lg animate-pulse" />
                    <div className="h-12 bg-zinc-100 rounded-lg animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Resolved Media Result */}
          {!isLoading && resolvedMedia && (
            <div className="mt-8 max-w-4xl mx-auto">
              <ResultCard
                media={resolvedMedia}
                mode={mode}
                onRecordDownload={recordHistoryItem}
              />
            </div>
          )}
        </section>

        {/* Guide, Capabilities & FAQ */}
        <div className="max-w-[1120px] mx-auto px-6 space-y-20">
          <GuideAndFeatures t={t} />
          <FaqSection t={t} />
        </div>
      </main>

      <Footer t={t} lang={lang} onChangeLang={setLang} />

      <HistoryDrawer
        open={historyOpen}
        t={t}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onSelectUrl={handleRefetchFromHistory}
        onRemoveItem={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
        onClearAll={() => setHistory([])}
      />
    </div>
  );
}
