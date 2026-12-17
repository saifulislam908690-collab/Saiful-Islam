export type DownloadFormatType = 'mp4' | 'mp3' | 'jpg';

export interface DownloadOption {
  id: string;
  label: string;
  quality: string;
  format: DownloadFormatType;
  sizeBytes?: number;
  url: string;
  filename: string;
  isPrimary?: boolean;
}

export interface ResolvedTikTokMedia {
  id: string;
  originalUrl: string;
  kind: 'video' | 'slideshow';
  title: string;
  coverUrl: string;
  durationSeconds: number;
  createdAt?: number;
  author: {
    uniqueId: string;
    nickname: string;
    avatarUrl: string;
  };
  stats: {
    plays?: number;
    likes?: number;
    comments?: number;
    shares?: number;
  };
  music?: {
    title: string;
    author: string;
    url: string;
  };
  options: DownloadOption[];
  images?: {
    index: number;
    previewUrl: string;
    downloadUrl: string;
    filename: string;
  }[];
}

export interface HistoryItem {
  id: string;
  originalUrl: string;
  title: string;
  authorHandle: string;
  authorName: string;
  coverUrl: string;
  kind: 'video' | 'slideshow';
  savedAt: number;
}
