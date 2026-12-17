import { Globe } from 'lucide-react';
import { LANGUAGES, type LanguageCode, type TranslationStrings } from '../i18n.ts';

interface FooterProps {
  t: TranslationStrings;
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
}

export function Footer({ t, lang, onChangeLang }: FooterProps) {
  return (
    <footer className="border-t border-zinc-200 bg-white mt-24">
      <div className="max-w-[1120px] mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="font-display text-base font-extrabold tracking-tight text-zinc-950">
            TikDownloader
          </div>
          <p className="text-xs text-zinc-500 max-w-md">{t.footerNotice}</p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <nav className="flex items-center gap-5 text-xs font-medium text-zinc-600">
            <a href="#downloader-workspace" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              Downloader
            </a>
            <a href="#how-to-heading" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              Guide
            </a>
            <a href="#faq" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              FAQ
            </a>
          </nav>

          <label className="inline-flex items-center gap-2 text-xs text-zinc-700 border border-zinc-300 rounded-lg px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 transition-colors">
            <Globe className="w-3.5 h-3.5 text-zinc-500" />
            <span className="sr-only">Language</span>
            <select
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
              aria-label="Select language"
              className="bg-transparent text-xs font-medium text-zinc-900 focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </footer>
  );
}
