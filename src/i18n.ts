export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'pt' | 'vi' | 'id' | 'ja';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'pt', label: 'Português' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'ja', label: '日本語' },
];

export interface TranslationStrings {
  navVideo: string;
  navAudio: string;
  navSlideshow: string;
  navFaq: string;
  navHistory: string;
  heroTitle: string;
  heroSubtitle: string;
  tabAll: string;
  tabVideo: string;
  tabAudio: string;
  tabSlideshow: string;
  inputPlaceholder: string;
  pasteBtn: string;
  clearBtn: string;
  downloadBtn: string;
  resolvingBtn: string;
  supportedHint: string;
  howToTitle: string;
  faqTitle: string;
  historyTitle: string;
  historyEmpty: string;
  clearHistory: string;
  closeLabel: string;
  footerNotice: string;
}

const EN_STRINGS: TranslationStrings = {
  navVideo: 'Video',
  navAudio: 'MP3 Audio',
  navSlideshow: 'Slideshow',
  navFaq: 'FAQ',
  navHistory: 'History',
  heroTitle: 'Download TikTok Videos Without Watermark',
  heroSubtitle:
    'Save TikTok videos in HD MP4, extract original MP3 audio tracks, or download multi-photo slideshows directly from your browser.',
  tabAll: 'All Formats',
  tabVideo: 'MP4 Video',
  tabAudio: 'MP3 Audio',
  tabSlideshow: 'Photo Slideshow',
  inputPlaceholder: 'Paste TikTok video or slideshow link here...',
  pasteBtn: 'Paste',
  clearBtn: 'Clear',
  downloadBtn: 'Download',
  resolvingBtn: 'Fetching...',
  supportedHint: 'Supports tiktok.com, vm.tiktok.com, vt.tiktok.com, and douyin.com links',
  howToTitle: 'How to Save TikTok Videos in Three Steps',
  faqTitle: 'Frequently Asked Questions',
  historyTitle: 'Recent Downloads',
  historyEmpty: 'Links you fetch will appear here for quick re-downloading.',
  clearHistory: 'Clear all',
  closeLabel: 'Close',
  footerNotice: 'For personal archiving and fair use. Respect creator rights and platform terms.',
};

const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: EN_STRINGS,
  es: {
    ...EN_STRINGS,
    navVideo: 'Video',
    navAudio: 'Audio MP3',
    navSlideshow: 'Fotos',
    navFaq: 'Preguntas',
    navHistory: 'Historial',
    heroTitle: 'Descargar Videos de TikTok Sin Marca de Agua',
    heroSubtitle:
      'Guarda videos de TikTok en MP4 HD, extrae el audio MP3 original o descarga presentaciones de fotos directamente en tu navegador.',
    tabAll: 'Todos los formatos',
    tabVideo: 'Video MP4',
    tabAudio: 'Audio MP3',
    tabSlideshow: 'Fotos',
    inputPlaceholder: 'Pega el enlace de TikTok aquí...',
    pasteBtn: 'Pegar',
    clearBtn: 'Limpiar',
    downloadBtn: 'Descargar',
    resolvingBtn: 'Buscando...',
    supportedHint: 'Compatible con enlaces tiktok.com, vm.tiktok.com, vt.tiktok.com y douyin.com',
    howToTitle: 'Cómo descargar videos de TikTok en tres pasos',
    faqTitle: 'Preguntas Frecuentes',
    historyTitle: 'Descargas Recientes',
    historyEmpty: 'Los enlaces que busques aparecerán aquí para descargarlos de nuevo.',
    clearHistory: 'Borrar todo',
    closeLabel: 'Cerrar',
    footerNotice: 'Para uso personal. Respeta los derechos de los creadores.',
  },
  fr: {
    ...EN_STRINGS,
    navVideo: 'Vidéo',
    navAudio: 'Audio MP3',
    navSlideshow: 'Diaporama',
    navFaq: 'FAQ',
    navHistory: 'Historique',
    heroTitle: 'Télécharger des Vidéos TikTok Sans Filigrane',
    heroSubtitle:
      'Enregistrez des vidéos TikTok en MP4 HD, extrayez la piste audio MP3 ou téléchargez des diaporamas photo depuis votre navigateur.',
    tabAll: 'Tous les formats',
    tabVideo: 'Vidéo MP4',
    tabAudio: 'Audio MP3',
    tabSlideshow: 'Diaporama',
    inputPlaceholder: 'Collez le lien TikTok ici...',
    pasteBtn: 'Coller',
    clearBtn: 'Effacer',
    downloadBtn: 'Télécharger',
    resolvingBtn: 'Analyse...',
    supportedHint: 'Compatible avec les liens tiktok.com, vm.tiktok.com, vt.tiktok.com et douyin.com',
    howToTitle: 'Comment enregistrer une vidéo TikTok en trois étapes',
    faqTitle: 'Questions Fréquentes',
    historyTitle: 'Téléchargements Récents',
    historyEmpty: 'Vos liens récents apparaîtront ici pour un accès rapide.',
    clearHistory: 'Tout effacer',
    closeLabel: 'Fermer',
    footerNotice: 'Pour archivage personnel. Respectez les droits des créateurs.',
  },
  de: {
    ...EN_STRINGS,
    navVideo: 'Video',
    navAudio: 'MP3 Audio',
    navSlideshow: 'Diashow',
    navFaq: 'FAQ',
    navHistory: 'Verlauf',
    heroTitle: 'TikTok Videos Ohne Wasserzeichen Herunterladen',
    heroSubtitle:
      'Speichere TikTok-Videos als HD-MP4, extrahiere den Original-MP3-Ton oder lade Foto-Diashows direkt im Browser herunter.',
    tabAll: 'Alle Formate',
    tabVideo: 'MP4 Video',
    tabAudio: 'MP3 Audio',
    tabSlideshow: 'Foto-Diashow',
    inputPlaceholder: 'TikTok-Link hier einfügen...',
    pasteBtn: 'Einfügen',
    clearBtn: 'Leeren',
    downloadBtn: 'Herunterladen',
    resolvingBtn: 'Lädt...',
    supportedHint: 'Unterstützt tiktok.com, vm.tiktok.com, vt.tiktok.com und douyin.com Links',
    howToTitle: 'TikTok-Videos in drei Schritten speichern',
    faqTitle: 'Häufig Gestellte Fragen',
    historyTitle: 'Letzte Downloads',
    historyEmpty: 'Abgerufene Links erscheinen hier zum schnellen erneuten Herunterladen.',
    clearHistory: 'Alle löschen',
    closeLabel: 'Schließen',
    footerNotice: 'Nur für den persönlichen Gebrauch. Urheberrechte beachten.',
  },
  pt: {
    ...EN_STRINGS,
    navVideo: 'Vídeo',
    navAudio: 'Áudio MP3',
    navSlideshow: 'Slides',
    navFaq: 'Perguntas',
    navHistory: 'Histórico',
    heroTitle: 'Baixar Vídeos do TikTok Sem Marca d’Água',
    heroSubtitle:
      'Salve vídeos do TikTok em MP4 HD, extraia o áudio MP3 original ou baixe apresentações de fotos direto no navegador.',
    tabAll: 'Todos os formatos',
    tabVideo: 'Vídeo MP4',
    tabAudio: 'Áudio MP3',
    tabSlideshow: 'Fotos',
    inputPlaceholder: 'Cole o link do TikTok aqui...',
    pasteBtn: 'Colar',
    clearBtn: 'Limpar',
    downloadBtn: 'Baixar',
    resolvingBtn: 'Buscando...',
    supportedHint: 'Compatível com links tiktok.com, vm.tiktok.com, vt.tiktok.com e douyin.com',
    howToTitle: 'Como baixar vídeos do TikTok em três passos',
    faqTitle: 'Perguntas Frequentes',
    historyTitle: 'Downloads Recentes',
    historyEmpty: 'Os links buscados aparecerão aqui para acesso rápido.',
    clearHistory: 'Limpar tudo',
    closeLabel: 'Fechar',
    footerNotice: 'Para arquivo pessoal. Respeite os direitos dos criadores.',
  },
  vi: {
    ...EN_STRINGS,
    navVideo: 'Video',
    navAudio: 'Nhạc MP3',
    navSlideshow: 'Ảnh Slide',
    navFaq: 'Hỏi đáp',
    navHistory: 'Lịch sử',
    heroTitle: 'Tải Video TikTok Không Logo Chất Lượng HD',
    heroSubtitle:
      'Lưu video TikTok MP4 không dính watermark, tách nhạc nền MP3 hoặc tải toàn bộ ảnh slideshow trực tiếp trên trình duyệt.',
    tabAll: 'Tất cả định dạng',
    tabVideo: 'Video MP4',
    tabAudio: 'Nhạc MP3',
    tabSlideshow: 'Ảnh Slideshow',
    inputPlaceholder: 'Dán liên kết TikTok tại đây...',
    pasteBtn: 'Dán',
    clearBtn: 'Xóa',
    downloadBtn: 'Tải xuống',
    resolvingBtn: 'Đang lấy...',
    supportedHint: 'Hỗ trợ liên kết tiktok.com, vm.tiktok.com, vt.tiktok.com và douyin.com',
    howToTitle: 'Cách tải video TikTok chỉ với 3 bước',
    faqTitle: 'Câu Hỏi Thường Gặp',
    historyTitle: 'Tải Xuống Gần Đây',
    historyEmpty: 'Các liên kết bạn đã tìm sẽ hiển thị tại đây.',
    clearHistory: 'Xóa tất cả',
    closeLabel: 'Đóng',
    footerNotice: 'Dành cho lưu trữ cá nhân. Tôn trọng bản quyền tác giả.',
  },
  id: {
    ...EN_STRINGS,
    navVideo: 'Video',
    navAudio: 'Audio MP3',
    navSlideshow: 'Slideshow',
    navFaq: 'FAQ',
    navHistory: 'Riwayat',
    heroTitle: 'Unduh Video TikTok Tanpa Tanda Air',
    heroSubtitle:
      'Simpan video TikTok dalam format MP4 HD, ekstrak audio MP3 asli, atau unduh slideshow foto langsung dari browser Anda.',
    tabAll: 'Semua Format',
    tabVideo: 'Video MP4',
    tabAudio: 'Audio MP3',
    tabSlideshow: 'Slideshow Foto',
    inputPlaceholder: 'Tempel tautan TikTok di sini...',
    pasteBtn: 'Tempel',
    clearBtn: 'Hapus',
    downloadBtn: 'Unduh',
    resolvingBtn: 'Memuat...',
    supportedHint: 'Mendukung tautan tiktok.com, vm.tiktok.com, vt.tiktok.com, dan douyin.com',
    howToTitle: 'Cara Menyimpan Video TikTok dalam Tiga Langkah',
    faqTitle: 'Pertanyaan yang Sering Diajukan',
    historyTitle: 'Unduhan Terbaru',
    historyEmpty: 'Tautan yang Anda ambil akan muncul di sini.',
    clearHistory: 'Hapus semua',
    closeLabel: 'Tutup',
    footerNotice: 'Untuk arsip pribadi. Hormati hak cipta kreator.',
  },
  ja: {
    ...EN_STRINGS,
    navVideo: '動画',
    navAudio: 'MP3音声',
    navSlideshow: '写真スライド',
    navFaq: 'よくある質問',
    navHistory: '履歴',
    heroTitle: '透かしなしでTikTok動画を保存',
    heroSubtitle:
      'TikTok動画をHD MP4で保存したり、オリジナルMP3音声や写真スライドショーをブラウザから直接ダウンロードできます。',
    tabAll: 'すべて',
    tabVideo: 'MP4動画',
    tabAudio: 'MP3音声',
    tabSlideshow: 'スライドショー',
    inputPlaceholder: 'TikTokのリンクをここに貼り付け...',
    pasteBtn: '貼り付け',
    clearBtn: 'クリア',
    downloadBtn: 'ダウンロード',
    resolvingBtn: '取得中...',
    supportedHint: 'tiktok.com・vm.tiktok.com・vt.tiktok.com・douyin.com に対応',
    howToTitle: '3ステップでTikTok動画を保存する方法',
    faqTitle: 'よくある質問',
    historyTitle: '最近の履歴',
    historyEmpty: '取得したリンクがここに表示されます。',
    clearHistory: 'すべて削除',
    closeLabel: '閉じる',
    footerNotice: '個人利用の範囲でお使いください。クリエイターの権利を尊重しましょう。',
  },
};

export function getTranslations(lang: LanguageCode): TranslationStrings {
  return TRANSLATIONS[lang] || EN_STRINGS;
}
