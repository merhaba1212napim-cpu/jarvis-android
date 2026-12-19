// Android köprüsü: Termux üzerinde çalışırken uygulama açar, kişi bulur, arama ekranını açar,
// YouTube ve Google'da arama sayfası açar. Yalnızca process.platform === 'android' iken çalışır.
// Güvenlik: aramayı doğrudan başlatmaz, sadece arama ekranını açar (kullanıcı tuşa basar).
// Komutlar execFile ile sabit argümanlarla çalışır; model metni kabuğa girmez.
import { execFile } from 'node:child_process';

const ANDROID = process.platform === 'android';

const UYGULAMALAR: Record<string, string> = {
  youtube: 'com.google.android.youtube',
  whatsapp: 'com.whatsapp',
  'whats app': 'com.whatsapp',
  instagram: 'com.instagram.android',
  chrome: 'com.android.chrome',
  spotify: 'com.spotify.music',
  harita: 'com.google.android.apps.maps',
  haritalar: 'com.google.android.apps.maps',
  maps: 'com.google.android.apps.maps',
  gmail: 'com.google.android.gm',
  takvim: 'com.google.android.calendar',
  galeri: 'com.google.android.apps.photos',
  fotograflar: 'com.google.android.apps.photos',
  'fotoğraflar': 'com.google.android.apps.photos',
  kamera: 'com.android.camera',
  saat: 'com.google.android.deskclock',
  ayarlar: 'com.android.settings',
  telefon: 'com.google.android.dialer',
  mesajlar: 'com.google.android.apps.messaging',
  twitter: 'com.twitter.android',
  x: 'com.twitter.android',
  netflix: 'com.netflix.mediaclient',
  trendyol: 'com.trendyol.app',
};

// Türkçe karakterleri sadeleştirerek eşleştirme
function norm(s: string): string {
  return s.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
    .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/\s+/g, ' ').trim();
}

function calistir(komut: string, argv: string[], zaman = 15_000): Promise<{ ok: boolean; out: string; err: string }> {
  return new Promise((cozum) => {
    execFile(komut, argv, { timeout: zaman, maxBuffer: 2_000_000 }, (e, out, err) =>
      cozum({ ok: !e, out: String(out ?? ''), err: String(err ?? e?.message ?? '') }));
  });
}

const yokAndroid = () => JSON.stringify({ ok: false, hata: "Bu özellik yalnızca Android'de (Termux) çalışır." });

export async function uygulamaAc(uygulama: string): Promise<string> {
  if (!ANDROID) return yokAndroid();
  const ad = norm(uygulama);
  const paket = UYGULAMALAR[ad] ?? Object.entries(UYGULAMALAR).find(([k]) => ad.includes(k))?.[1];
  if (!paket) return JSON.stringify({ ok: false, hata: `"${uygulama}" tanıdığım bir uygulama değil. Bilinenler: ${Object.keys(UYGULAMALAR).slice(0, 12).join(', ')}…` });
  const r = await calistir('monkey', ['-p', paket, '-c', 'android.intent.category.LAUNCHER', '1']);
  return JSON.stringify(r.ok && !/No activities found|Error/i.test(r.out + r.err)
    ? { ok: true, uygulama: ad, paket }
    : { ok: false, hata: 'Uygulama açılamadı. Uygulama kurulu olmayabilir.', ayrinti: (r.err || r.out).slice(0, 200) });
}

async function kisiBul(isim: string): Promise<{ ad: string; numara: string } | null> {
  const r = await calistir('termux-contact-list', [], 20_000);
  if (!r.ok) return null;
  let liste: any[] = [];
  try { liste = JSON.parse(r.out); } catch { return null; }
  const aranan = norm(isim);
  const bulunan = liste.find((k) => norm(String(k.name ?? '')) === aranan)
    ?? liste.find((k) => norm(String(k.name ?? '')).includes(aranan));
  return bulunan?.number ? { ad: String(bulunan.name), numara: String(bulunan.number).replace(/[^\d+]/g, '') } : null;
}

// Arama ekranını açar. Doğrudan aramaz: kullanıcı tuşa basar.
export async function aramaEkraniAc(kisi: string): Promise<string> {
  if (!ANDROID) return yokAndroid();
  const k = await kisiBul(kisi);
  if (!k) return JSON.stringify({ ok: false, hata: `"${kisi}" rehberde bulunamadı ya da Termux:API kurulu değil (Termux:API uygulaması + izin gerekir).` });
  const r = await calistir('am', ['start', '-a', 'android.intent.action.DIAL', '-d', `tel:${k.numara}`]);
  return JSON.stringify(r.ok
    ? { ok: true, kisi: k.ad, mesaj: `${k.ad} için arama ekranı açıldı. Aramayı siz başlatın.` }
    : { ok: false, hata: 'Arama ekranı açılamadı.', ayrinti: (r.err || r.out).slice(0, 200) });
}

async function tarayiciAc(url: string): Promise<{ ok: boolean; out: string; err: string }> {
  return calistir('am', ['start', '-a', 'android.intent.action.VIEW', '-d', url]);
}

export async function googleAra(sorgu: string): Promise<string> {
  if (!ANDROID) return yokAndroid();
  const url = `https://www.google.com/search?q=${encodeURIComponent(sorgu)}`;
  const r = await tarayiciAc(url);
  return JSON.stringify(r.ok ? { ok: true, sorgu, url } : { ok: false, hata: 'Tarayıcı açılamadı.', ayrinti: (r.err || r.out).slice(0, 200) });
}

// YouTube: anahtar varsa en iyi sonucu doğrudan açar, yoksa arama sayfasını açar.
export async function youtubeAc(sorgu: string, ilkVideoId?: string): Promise<string> {
  if (!ANDROID) return yokAndroid();
  const url = ilkVideoId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(ilkVideoId)}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(sorgu)}`;
  const r = await tarayiciAc(url);
  return JSON.stringify(r.ok ? { ok: true, sorgu, url } : { ok: false, hata: 'YouTube açılamadı.', ayrinti: (r.err || r.out).slice(0, 200) });
}

export const ANDROID_TOOLS: any[] = [
  {
    type: 'function',
    function: {
      name: 'android_uygulama_ac',
      description: "Telefonda bir uygulamayı açar. Örnekler: youtube, whatsapp, instagram, chrome, spotify, harita, gmail, takvim, galeri, kamera, saat, ayarlar, telefon, mesajlar, netflix, trendyol.",
      parameters: { type: 'object', properties: { uygulama: { type: 'string', description: 'Uygulama adı, ör. "whatsapp"' } }, required: ['uygulama'] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'android_kisi_ara',
      description: "Rehberdeki bir kişinin arama ekranını açar. Aramayı kendisi başlatmaz; kullanıcının tuşa basması gerekir. 'X'i ara' gibi isteklerde kullanılır.",
      parameters: { type: 'object', properties: { kisi: { type: 'string', description: 'Rehberdeki kişi adı' } }, required: ['kisi'] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'youtube_ac',
      description: "YouTube'da arama yapıp sonucu telefonda açar. 'YouTube'da X ara', 'X videosu aç' gibi isteklerde kullanılır.",
      parameters: { type: 'object', properties: { sorgu: { type: 'string', description: 'Aranacak metin' } }, required: ['sorgu'] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'google_ara',
      description: "Google'da arama sayfasını telefonda açar. Kullanıcı sadece Google'da aramasını isterse kullanılır. Cevabı kendin araştırıp söylemek için bunu kullanma, wiki_lookup ya da get_news kullan.",
      parameters: { type: 'object', properties: { sorgu: { type: 'string', description: 'Aranacak metin' } }, required: ['sorgu'] },
    },
  },
];

export async function androidArac(name: string, args: any): Promise<string | null> {
  switch (name) {
    case 'android_uygulama_ac': return uygulamaAc(String(args.uygulama ?? ''));
    case 'android_kisi_ara': return aramaEkraniAc(String(args.kisi ?? ''));
    case 'youtube_ac': return youtubeAc(String(args.sorgu ?? ''));
    case 'google_ara': return googleAra(String(args.sorgu ?? ''));
    default: return null;
  }
}
