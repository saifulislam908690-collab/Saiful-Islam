import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { TranslationStrings } from '../i18n.ts';

interface FaqSectionProps {
  t: TranslationStrings;
}

const FAQ_ITEMS = [
  {
    q: 'Does TikDownloader add any watermark to saved videos?',
    a: 'No. When you select "Without Watermark (HD)" or "Without Watermark", the video file is delivered clean without the TikTok username overlay or any third-party branding.',
  },
  {
    q: 'Where are downloaded MP4 and MP3 files saved on iPhone, Android, and desktop?',
    a: 'On iPhone and iPad (Safari), files save to the Files app inside the Downloads folder. On Android Chrome and desktop browsers (Chrome, Firefox, Edge, Safari), files go straight to your default Downloads directory.',
  },
  {
    q: 'Can I download TikTok photo slideshows as separate images?',
    a: 'Yes. Paste a TikTok photo post link and TikDownloader detects the carousel automatically, letting you download individual JPEG slides, all slides at once, or the background MP3 track.',
  },
  {
    q: 'Why does a private or friends-only TikTok link fail to resolve?',
    a: 'TikDownloader only accesses publicly available TikTok and Douyin posts. Videos set to Private, Friends-only, or restricted by region/age cannot be fetched.',
  },
  {
    q: 'Do I need to install an app, browser extension, or create an account?',
    a: 'No installation or sign-up is required. Recent lookups are stored locally in your own browser storage for convenience and can be cleared anytime from the History panel.',
  },
];

export function FaqSection({ t }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24">
      <div className="mb-8">
        <h2
          id="faq-heading"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950"
        >
          {t.faqTitle}
        </h2>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-200">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-zinc-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950"
              >
                <span className="font-display text-sm sm:text-base font-semibold text-zinc-950">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-150 ${
                    isOpen ? 'rotate-180 text-zinc-950' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-zinc-600 leading-relaxed max-w-[72ch]">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
