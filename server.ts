import dns from 'node:dns/promises';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { Readable } from 'node:stream';
import express, { type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import type { DownloadOption, ResolvedTikTokMedia } from './src/types.ts';

const PORT = 3000;

const ALLOWED_TIKTOK_HOSTS = new Set([
  'tiktok.com',
  'www.tiktok.com',
  'm.tiktok.com',
  'vm.tiktok.com',
  'vt.tiktok.com',
  'douyin.com',
  'www.douyin.com',
  'v.douyin.com',
  'iesdouyin.com',
]);

const ALLOWED_CDN_HOST_SUFFIXES = [
  '.tiktokcdn.com',
  '.tiktokcdn-us.com',
  '.tiktokcdn-eu.com',
  '.tiktokcdn-in.com',
  '.tiktokv.com',
  '.tiktokv-us.com',
  '.byteoversea.com',
  '.ibytedtos.com',
  '.ibyteimg.com',
  '.muscdn.com',
  '.tikwm.com',
  '.akamaized.net',
  '.snssdk.com',
  '.douyinpic.com',
  '.douyinvod.com',
  '.byteimg.com',
  '.pstatp.com',
  '.tiktok.com',
];

function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.toLowerCase().trim();
  if (normalized.startsWith('::ffff:')) {
    return isPrivateOrReservedIp(normalized.slice(7));
  }
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(normalized)) {
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
      return true;
    }
    return false;
  }
  return true;
}

async function assertSafeRemoteHost(hostname: string): Promise<void> {
  const cleanHost = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!cleanHost || cleanHost === 'localhost' || cleanHost.endsWith('.local')) {
    throw new Error('Disallowed host');
  }
  if (net.isIP(cleanHost)) {
    if (isPrivateOrReservedIp(cleanHost)) {
      throw new Error('Disallowed private IP');
    }
    return;
  }
  const records = await dns.lookup(cleanHost, { all: true });
  if (!records.length) {
    throw new Error('Host resolution failed');
  }
  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new Error('Disallowed private network address');
    }
  }
}

function parseAllowedTikTokUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_TIKTOK_HOSTS.has(host)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseAllowedCdnUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    const matchesSuffix = ALLOWED_CDN_HOST_SUFFIXES.some(
      (suffix) => host === suffix.slice(1) || host.endsWith(suffix)
    );
    if (!matchesSuffix) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function safeFetchWithRedirects(
  initialUrl: URL,
  validator: (raw: string) => URL | null,
  init: RequestInit = {},
  maxRedirects = 4
): Promise<globalThis.Response> {
  let currentUrl = initialUrl;
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    await assertSafeRemoteHost(currentUrl.hostname);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(currentUrl.toString(), {
        ...init,
        redirect: 'manual',
        signal: controller.signal,
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) {
          throw new Error('Redirect without location');
        }
        const resolvedNext = new URL(location, currentUrl).toString();
        const validatedNext = validator(resolvedNext);
        if (!validatedNext) {
          throw new Error('Redirect target is outside allowed domains');
        }
        currentUrl = validatedNext;
        continue;
      }
      return response;
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error('Too many redirects');
}

function sanitizeFilename(raw: string, ext: 'mp4' | 'mp3' | 'jpg'): string {
  const base = raw
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  return `${base || 'tiktok_media'}.${ext}`;
}

function normalizeCdnUrl(raw: string | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  if (raw.startsWith('//')) return `https:${raw}`;
  if (raw.startsWith('/')) return `https://www.tikwm.com${raw}`;
  return raw;
}

function buildThumbProxyUrl(rawUrl: string): string {
  const normalized = normalizeCdnUrl(rawUrl);
  if (!normalized || !parseAllowedCdnUrl(normalized)) return '';
  return `/api/thumb?url=${encodeURIComponent(normalized)}`;
}

function buildDownloadProxyUrl(rawUrl: string, filename: string, type: 'mp4' | 'mp3' | 'jpg'): string {
  return `/api/download?url=${encodeURIComponent(rawUrl)}&filename=${encodeURIComponent(filename)}&type=${type}`;
}

interface TikWmApiResponse {
  code: number;
  msg: string;
  data?: {
    id?: string;
    title?: string;
    cover?: string;
    origin_cover?: string;
    duration?: number;
    play?: string;
    hdplay?: string;
    wmplay?: string;
    size?: number;
    hd_size?: number;
    wm_size?: number;
    music?: string;
    music_info?: {
      title?: string;
      author?: string;
      play?: string;
    };
    play_count?: number;
    digg_count?: number;
    comment_count?: number;
    share_count?: number;
    create_time?: number;
    author?: {
      id?: string;
      unique_id?: string;
      nickname?: string;
      avatar?: string;
    };
    images?: string[];
  };
}

async function resolveViaTikWm(targetUrl: string): Promise<ResolvedTikTokMedia> {
  const endpoint = new URL('https://www.tikwm.com/api/');
  endpoint.searchParams.set('url', targetUrl);
  endpoint.searchParams.set('hd', '1');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  let payload: TikWmApiResponse;
  try {
    const res = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; TikDownloader/1.0)',
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Upstream status ${res.status}`);
    }
    payload = (await res.json()) as TikWmApiResponse;
  } finally {
    clearTimeout(timeout);
  }

  if (payload.code !== 0 || !payload.data) {
    throw new Error(payload.msg || 'Could not resolve this TikTok link.');
  }

  const d = payload.data;
  const videoId = d.id || String(Date.now());
  const authorHandle = d.author?.unique_id || 'creator';
  const baseFilePrefix = `tikdownloader_${authorHandle}_${videoId}`;
  const isSlideshow = Array.isArray(d.images) && d.images.length > 0;

  const options: DownloadOption[] = [];

  const hdUrl = normalizeCdnUrl(d.hdplay);
  const sdUrl = normalizeCdnUrl(d.play);
  const wmUrl = normalizeCdnUrl(d.wmplay);
  const musicUrl = normalizeCdnUrl(d.music || d.music_info?.play);

  if (!isSlideshow) {
    if (hdUrl && parseAllowedCdnUrl(hdUrl)) {
      const filename = sanitizeFilename(`${baseFilePrefix}_hd`, 'mp4');
      options.push({
        id: 'hd',
        label: 'Without Watermark (HD)',
        quality: '1080p HD · MP4',
        format: 'mp4',
        sizeBytes: d.hd_size,
        url: buildDownloadProxyUrl(hdUrl, filename, 'mp4'),
        filename,
        isPrimary: true,
      });
    }

    if (sdUrl && parseAllowedCdnUrl(sdUrl) && sdUrl !== hdUrl) {
      const filename = sanitizeFilename(`${baseFilePrefix}_sd`, 'mp4');
      options.push({
        id: 'sd',
        label: 'Without Watermark',
        quality: 'Standard · MP4',
        format: 'mp4',
        sizeBytes: d.size,
        url: buildDownloadProxyUrl(sdUrl, filename, 'mp4'),
        filename,
        isPrimary: options.length === 0,
      });
    }

    if (wmUrl && parseAllowedCdnUrl(wmUrl)) {
      const filename = sanitizeFilename(`${baseFilePrefix}_wm`, 'mp4');
      options.push({
        id: 'wm',
        label: 'With Watermark',
        quality: 'Original · MP4',
        format: 'mp4',
        sizeBytes: d.wm_size,
        url: buildDownloadProxyUrl(wmUrl, filename, 'mp4'),
        filename,
      });
    }
  }

  if (musicUrl && parseAllowedCdnUrl(musicUrl)) {
    const filename = sanitizeFilename(`${baseFilePrefix}_audio`, 'mp3');
    options.push({
      id: 'mp3',
      label: 'Original Sound Audio',
      quality: 'Audio · MP3',
      format: 'mp3',
      url: buildDownloadProxyUrl(musicUrl, filename, 'mp3'),
      filename,
      isPrimary: isSlideshow,
    });
  }

  const images = isSlideshow
    ? d.images!
        .map((rawImg) => normalizeCdnUrl(rawImg))
        .filter((imgUrl) => Boolean(parseAllowedCdnUrl(imgUrl)))
        .map((imgUrl, idx) => {
          const filename = sanitizeFilename(`${baseFilePrefix}_slide_${idx + 1}`, 'jpg');
          return {
            index: idx + 1,
            previewUrl: buildThumbProxyUrl(imgUrl),
            downloadUrl: buildDownloadProxyUrl(imgUrl, filename, 'jpg'),
            filename,
          };
        })
    : undefined;

  return {
    id: videoId,
    originalUrl: targetUrl,
    kind: isSlideshow ? 'slideshow' : 'video',
    title: (d.title || '').trim() || `TikTok by @${authorHandle}`,
    coverUrl: buildThumbProxyUrl(d.cover || d.origin_cover || ''),
    durationSeconds: Number(d.duration) || 0,
    createdAt: d.create_time,
    author: {
      uniqueId: authorHandle,
      nickname: (d.author?.nickname || '').trim() || authorHandle,
      avatarUrl: buildThumbProxyUrl(d.author?.avatar || ''),
    },
    stats: {
      plays: d.play_count,
      likes: d.digg_count,
      comments: d.comment_count,
      shares: d.share_count,
    },
    music: musicUrl
      ? {
          title: d.music_info?.title || 'Original Sound',
          author: d.music_info?.author || authorHandle,
          url: musicUrl,
        }
      : undefined,
    options,
    images,
  };
}

// Simple per-IP sliding window rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(req: Request, maxRequests: number, windowMs: number): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) {
    return false;
  }
  bucket.count += 1;
  return true;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/resolve', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, 30, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }

    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const parsedUrl = parseAllowedTikTokUrl(rawUrl);
    if (!parsedUrl) {
      res.status(400).json({
        error: 'Please enter a valid TikTok video or slideshow link (for example, https://www.tiktok.com/@user/video/... or https://vm.tiktok.com/...).',
      });
      return;
    }

    try {
      await assertSafeRemoteHost(parsedUrl.hostname);
      const resolved = await resolveViaTikWm(parsedUrl.toString());
      if (resolved.options.length === 0 && (!resolved.images || resolved.images.length === 0)) {
        res.status(422).json({
          error: 'No downloadable media streams were found for this link. The post may be private or removed.',
        });
        return;
      }
      res.json(resolved);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to resolve video link.';
      res.status(422).json({
        error: message.includes('abort')
          ? 'The video lookup timed out. Please try again.'
          : message,
      });
    }
  });

  app.get('/api/thumb', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const parsed = parseAllowedCdnUrl(rawUrl);
    if (!parsed) {
      res.status(400).send('Invalid media URL');
      return;
    }

    try {
      const upstream = await safeFetchWithRedirects(parsed, parseAllowedCdnUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; TikDownloader/1.0)',
          Referer: 'https://www.tiktok.com/',
        },
      });
      if (!upstream.ok || !upstream.body) {
        res.status(502).send('Thumbnail unavailable');
        return;
      }
      const contentType = upstream.headers.get('content-type') || 'image/jpeg';
      if (!contentType.startsWith('image/')) {
        res.status(415).send('Unsupported thumbnail format');
        return;
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      Readable.fromWeb(upstream.body as unknown as import('node:stream/web').ReadableStream).pipe(res);
    } catch {
      res.status(502).send('Thumbnail fetch failed');
    }
  });

  app.get('/api/download', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, 60, 60_000)) {
      res.status(429).send('Rate limit exceeded. Please try again shortly.');
      return;
    }

    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const rawFilename = typeof req.query.filename === 'string' ? req.query.filename : 'tiktok_media';
    const rawType = req.query.type === 'mp3' || req.query.type === 'jpg' ? req.query.type : 'mp4';

    const parsed = parseAllowedCdnUrl(rawUrl);
    if (!parsed) {
      res.status(400).send('Invalid download URL');
      return;
    }

    const safeFilename = sanitizeFilename(rawFilename.replace(/\.[^.]+$/, ''), rawType);
    const mimeByType = {
      mp4: 'video/mp4',
      mp3: 'audio/mpeg',
      jpg: 'image/jpeg',
    } as const;

    try {
      const upstream = await safeFetchWithRedirects(parsed, parseAllowedCdnUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; TikDownloader/1.0)',
          Referer: 'https://www.tiktok.com/',
        },
      });
      if (!upstream.ok || !upstream.body) {
        res.status(502).send('Media stream unavailable');
        return;
      }

      const contentLength = upstream.headers.get('content-length');
      res.setHeader('Content-Type', mimeByType[rawType]);
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }

      Readable.fromWeb(upstream.body as unknown as import('node:stream/web').ReadableStream).pipe(res);
    } catch {
      res.status(502).send('Failed to download media file');
    }
  });

  const distPath = path.resolve(process.cwd(), 'dist');
  const useProductionAssets =
    process.env.NODE_ENV === 'production' ||
    (process.env.NODE_ENV !== 'development' && fs.existsSync(distPath));

  if (useProductionAssets) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TikDownloader server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Server startup error:', error);
  process.exit(1);
});
