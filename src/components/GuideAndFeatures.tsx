import type { TranslationStrings } from '../i18n.ts';

interface GuideAndFeaturesProps {
  t: TranslationStrings;
}

const STEPS = [
  {
    num: '01.',
    title: 'Copy the TikTok Link',
    body: 'Open the TikTok app or website, tap Share on any public video or photo slideshow, and select Copy Link.',
  },
  {
    num: '02.',
    title: 'Paste & Fetch Streams',
    body: 'Paste the link into the input bar above and press Download. Our resolver extracts the watermark-free video, audio track, and cover metadata.',
  },
  {
    num: '03.',
    title: 'Save MP4, MP3, or Photos',
    body: 'Choose 1080p HD MP4 without watermark, extract the standalone MP3 soundtrack, or save individual JPEG frames directly to your device.',
  },
];

export function GuideAndFeatures({ t }: GuideAndFeaturesProps) {
  return (
    <div className="space-y-20">
      {/* Editorial 3-Step Guide */}
      <section aria-labelledby="how-to-heading">
        <div className="mb-8">
          <h2
            id="how-to-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950"
          >
            {t.howToTitle}
          </h2>
        </div>

        <div className="divide-y divide-zinc-200 border-y border-zinc-200 bg-white rounded-xl px-6">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
            >
              <div className="md:col-span-4 flex items-baseline gap-3">
                <span className="font-mono tabular-nums text-sm font-semibold text-rose-700">
                  {step.num}
                </span>
                <h3 className="font-display text-base font-bold text-zinc-950">
                  {step.title}
                </h3>
              </div>
              <p className="md:col-span-8 text-sm text-zinc-600 leading-relaxed max-w-[68ch]">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Asymmetric Bento Capabilities Grid */}
      <section aria-labelledby="capabilities-heading">
        <div className="mb-8">
          <h2
            id="capabilities-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950"
          >
            Built for Clean Media Archiving
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                Video Quality
              </p>
              <h3 className="font-display text-xl font-bold text-zinc-950 mb-3">
                Original MP4 Streams Without Corner Watermarks
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-[62ch]">
                Every video link is resolved to its source CDN stream before encoding overlays are stamped, preserving sharp 1080p frames, native frame rates, and original audio sync.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-zinc-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 font-mono tabular-nums">
              <span>MP4 H.264</span>
              <span aria-hidden="true">·</span>
              <span>Up to 1080p HD</span>
              <span aria-hidden="true">·</span>
              <span>Direct attachment streaming</span>
            </div>
          </div>

          <div className="md:col-span-1 bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                Audio
              </p>
              <h3 className="font-display text-xl font-bold text-zinc-950 mb-3">
                TikTok to MP3
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Separate background music, remixes, and voiceovers from any TikTok post as a portable MP3 audio file.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-zinc-100 text-xs text-zinc-500 font-mono">
              MPEG Audio · Ready for offline playback
            </div>
          </div>

          <div className="md:col-span-1 bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                Carousels
              </p>
              <h3 className="font-display text-xl font-bold text-zinc-950 mb-3">
                Photo Slideshow Extractor
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Multi-image TikTok posts automatically unpack into individual high-resolution JPEG cards alongside the accompanying music track.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-zinc-100 text-xs text-zinc-500 font-mono">
              Individual or batch JPEG saves
            </div>
          </div>

          <div className="md:col-span-2 bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                Compatibility
              </p>
              <h3 className="font-display text-xl font-bold text-zinc-950 mb-3">
                Works Across iPhone, Android, macOS, and Windows
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-[62ch]">
                Files stream with explicit attachment headers rather than opening a raw player tab, saving directly to your Safari Files app, Android Downloads folder, or desktop disk without browser extensions.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-zinc-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 font-mono">
              <span>iOS Safari</span>
              <span aria-hidden="true">·</span>
              <span>Android Chrome</span>
              <span aria-hidden="true">·</span>
              <span>Desktop Browsers</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
