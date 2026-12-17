import type { TranslationStrings } from '../i18n.ts';

export type DownloaderMode = 'all' | 'video' | 'audio' | 'slideshow';

interface HeaderProps {
  t: TranslationStrings;
  historyCount: number;
  onSelectMode: (mode: DownloaderMode) => void;
  onOpenHistory: () => void;
}

export function Header({ t, historyCount, onSelectMode, onOpenHistory }: HeaderProps) {
  const handleNavMode = (mode: DownloaderMode) => {
    onSelectMode(mode);
    const el = document.getElementById('downloader-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-zinc-50/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-[1120px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-lg font-extrabold tracking-tight text-zinc-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 rounded-sm"
        >
          TikDownloader
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600" aria-label="Primary">
          <button
            type="button"
            onClick={() => handleNavMode('video')}
            className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navVideo}
          </button>
          <button
            type="button"
            onClick={() => handleNavMode('audio')}
            className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navAudio}
          </button>
          <button
            type="button"
            onClick={() => handleNavMode('slideshow')}
            className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.navSlideshow}
          </button>
          <a
            href="#faq"
            className="hover:text-zinc-950 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navFaq}
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenHistory}
            className="px-4 py-2 text-xs font-semibold text-zinc-900 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
          >
            {historyCount > 0 ? `${t.navHistory} (${historyCount})` : t.navHistory}
          </button>
        </div>
      </div>
    </header>
  );
}
