import { useState } from 'react';
import { Check, Copy, Download, Film, Image as ImageIcon, Music, Play } from 'lucide-react';
import type { DownloadOption, ResolvedTikTokMedia } from '../types.ts';
import type { DownloaderMode } from './Header.tsx';

interface ResultCardProps {
  media: ResolvedTikTokMedia;
  mode: DownloaderMode;
  onRecordDownload: (media: ResolvedTikTokMedia) => void;
}

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatBytes(bytes?: number): string | null {
  if (!bytes || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function formatCompactNumber(num?: number): string | null {
  if (typeof num !== 'number' || Number.isNaN(num)) return null;
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(num);
}

export function ResultCard({ media, mode, onRecordDownload }: ResultCardProps) {
  const [downloadedIds, setDownloadedIds] = useState<Record<string, boolean>>({});
  const [coverFailed, setCoverFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const filteredOptions = media.options.filter((opt) => {
    if (mode === 'audio') return opt.format === 'mp3';
    if (mode === 'video') return opt.format === 'mp4';
    return true;
  });

  const displayOptions = filteredOptions.length > 0 ? filteredOptions : media.options;

  const handleOptionClick = (opt: DownloadOption) => {
    setDownloadedIds((prev) => ({ ...prev, [opt.id]: true }));
    onRecordDownload(media);
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(media.title);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 1800);
    } catch {
      // Ignore clipboard rejection
    }
  };

  const handleDownloadAllSlides = () => {
    if (!media.images || media.images.length === 0) return;
    onRecordDownload(media);
    media.images.forEach((img, idx) => {
      setTimeout(() => {
        const anchor = document.createElement('a');
        anchor.href = img.downloadUrl;
        anchor.download = img.filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
      }, idx * 280);
    });
  };

  const statItems: string[] = [];
  const plays = formatCompactNumber(media.stats.plays);
  const likes = formatCompactNumber(media.stats.likes);
  const comments = formatCompactNumber(media.stats.comments);
  const shares = formatCompactNumber(media.stats.shares);
  if (plays) statItems.push(`${plays} plays`);
  if (likes) statItems.push(`${likes} likes`);
  if (comments) statItems.push(`${comments} comments`);
  if (shares) statItems.push(`${shares} shares`);

  return (
    <section
      aria-label="Resolved TikTok media"
      className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm"
    >
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left column: Cover preview */}
        <div className="w-full max-w-[260px] mx-auto lg:mx-0 shrink-0">
          <div className="relative aspect-[9/14] w-full rounded-lg overflow-hidden bg-zinc-900 border border-zinc-200">
            {media.coverUrl && !coverFailed ? (
              <img
                src={media.coverUrl}
                alt={media.title}
                referrerPolicy="no-referrer"
                onError={() => setCoverFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-950 text-zinc-400 p-4 text-center">
                {media.kind === 'slideshow' ? (
                  <ImageIcon className="w-8 h-8 mb-2 text-zinc-300" />
                ) : (
                  <Film className="w-8 h-8 mb-2 text-zinc-300" />
                )}
                <span className="text-xs font-medium text-zinc-300 line-clamp-2">
                  @{media.author.uniqueId}
                </span>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end justify-between px-3 pb-3 text-white">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                {media.kind === 'slideshow' ? (
                  <>
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">
                      {media.images?.length ?? 0} photos
                    </span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span className="font-mono tabular-nums">
                      {formatDuration(media.durationSeconds)}
                    </span>
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Right column: Metadata & download streams */}
        <div className="flex-1 min-w-0 w-full">
          {/* Author + metadata line (zero pills) */}
          <div className="flex items-center gap-3 mb-3">
            {media.author.avatarUrl && !avatarFailed ? (
              <img
                src={media.author.avatarUrl}
                alt={media.author.nickname}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-9 h-9 rounded-full object-cover border border-zinc-200 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-zinc-200 text-zinc-700 flex items-center justify-center text-xs font-bold shrink-0">
                {media.author.nickname.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm text-zinc-950 font-semibold truncate">
                <span className="truncate">{media.author.nickname}</span>
                <span className="text-zinc-400 font-normal" aria-hidden="true">·</span>
                <span className="text-zinc-600 font-normal truncate">@{media.author.uniqueId}</span>
              </div>
              {statItems.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                  {statItems.map((item, idx) => (
                    <span key={item} className="inline-flex items-center gap-2">
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Caption + copy caption */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100">
            <h2 className="text-base sm:text-lg font-semibold text-zinc-950 leading-snug line-clamp-3">
              {media.title}
            </h2>
            <button
              type="button"
              onClick={handleCopyCaption}
              title="Copy caption"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedCaption ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy text</span>
                </>
              )}
            </button>
          </div>

          {/* Music line */}
          {media.music && (
            <div className="flex items-center gap-2 py-3 text-xs text-zinc-600 border-b border-zinc-100">
              <Music className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <span className="truncate">
                {media.music.title}
                {media.music.author ? ` — ${media.music.author}` : ''}
              </span>
            </div>
          )}

          {/* Download stream options */}
          <div className="divide-y divide-zinc-100 mt-2">
            {displayOptions.map((opt) => {
              const sizeStr = formatBytes(opt.sizeBytes);
              const isDone = Boolean(downloadedIds[opt.id]);

              return (
                <div
                  key={opt.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-zinc-950">{opt.label}</div>
                    <div className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                      {opt.quality}
                      {sizeStr ? ` · ${sizeStr}` : ''}
                    </div>
                  </div>

                  <a
                    href={opt.url}
                    download={opt.filename}
                    onClick={() => handleOptionClick(opt)}
                    className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 ${
                      opt.isPrimary
                        ? 'bg-rose-700 text-white hover:bg-rose-800'
                        : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    {isDone ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Download Started</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Download {opt.format.toUpperCase()}</span>
                      </>
                    )}
                  </a>
                </div>
              );
            })}
          </div>

          {/* Photo slideshow grid when applicable */}
          {media.kind === 'slideshow' && media.images && media.images.length > 0 && (
            <div className="mt-6 pt-5 border-t border-zinc-200">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="text-sm font-semibold text-zinc-950">
                  Slideshow Photos ({media.images.length})
                </h3>
                <button
                  type="button"
                  onClick={handleDownloadAllSlides}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save All Photos</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {media.images.map((img) => (
                  <div
                    key={img.index}
                    className="border border-zinc-200 rounded-lg overflow-hidden bg-zinc-50 flex flex-col"
                  >
                    <div className="aspect-[3/4] bg-zinc-200 overflow-hidden">
                      <img
                        src={img.previewUrl}
                        alt={`Slide ${img.index}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <a
                      href={img.downloadUrl}
                      download={img.filename}
                      onClick={() => onRecordDownload(media)}
                      className="px-3 py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 transition-colors flex items-center justify-between whitespace-nowrap"
                    >
                      <span className="font-mono tabular-nums">#{img.index}</span>
                      <span className="inline-flex items-center gap-1">
                        <Download className="w-3.5 h-3.5" />
                        JPG
                      </span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
