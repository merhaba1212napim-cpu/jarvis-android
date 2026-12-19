#!/data/data/com.termux/files/usr/bin/bash
# Jarvis özellik ayarları: ses (ElevenLabs), YouTube, fotoğraf, hava durumu, kişisel bilgiler.
# Her alanı sırayla sorar. Boş bırakırsanız o ayar atlanır. Anahtarlar gizli girilir (ekranda görünmez).
# Kullanım: bash ~/jarvis/mobil/ozellikler.sh
ENV="${JARVIS_ENV:-$HOME/jarvis/server/.env}"
[ -f "$ENV" ] || cp "$(dirname "$ENV")/.env.example" "$ENV"

# $1 anahtar adı, $2 açıklama, $3 gizli mi (s/h)
ayarla() {
  local anahtar="$1" aciklama="$2" gizli="$3" mevcut deger
  mevcut=$(grep -E "^${anahtar}=" "$ENV" | head -1 | cut -d= -f2-)
  if [ -n "$mevcut" ]; then
    echo "[ATLA] $anahtar zaten dolu"
    return
  fi
  echo ""
  echo "$aciklama"
  if [ "$gizli" = "s" ]; then read -rs -p "$anahtar: " deger; echo; else read -rp "$anahtar: " deger; fi
  [ -z "$deger" ] && { echo "[ATLA] boş bırakıldı"; return; }
  ANAHTAR="$anahtar" DEGER="$deger" ENV_DOSYA="$ENV" python3 - <<'PY'
import os, re
a, d, f = os.environ['ANAHTAR'], os.environ['DEGER'], os.environ['ENV_DOSYA']
satirlar = open(f, encoding='utf-8').read().splitlines()
yeni, bulundu = [], False
for s in satirlar:
    if re.match(rf'^{re.escape(a)}=', s) and not bulundu:
        yeni.append(f'{a}={d}'); bulundu = True
    else:
        yeni.append(s)
if not bulundu:
    yeni.append(f'{a}={d}')
open(f, 'w', encoding='utf-8').write('\n'.join(yeni) + '\n')
PY
  echo "[ OK ] $anahtar kaydedildi"
}

echo "== Jarvis özellik ayarları =="
echo "Boş bırakmak = atla. Sonradan değiştirmek için: nano $ENV"

ayarla ELEVENLABS_API_KEY "ElevenLabs: daha doğal ses. elevenlabs.io → Profile → API Keys" s
ayarla YOUTUBE_API_KEY    "YouTube: 'video aç' komutları. console.cloud.google.com → YouTube Data API v3 → API anahtarı" s
ayarla PEXELS_API_KEY     "Pexels: video modunda stok fotoğraf. pexels.com/api" s
ayarla UNSPLASH_ACCESS_KEY "Unsplash (Pexels yerine de olur). unsplash.com/developers" s
ayarla WINDY_WEBCAMS_API_KEY "Windy webcam (kamera). api.windy.com/keys" s
ayarla USER_NAME          "Jarvis sizi nasıl çağırsın? (ör. Halil)" a
ayarla WEATHER_CITY       "Hava durumu için şehriniz (ör. İstanbul)" a
ayarla WEATHER_LAT        "Şehrin enlemi (ör. 41.01 İstanbul için)" a
ayarla WEATHER_LON        "Şehrin boylamı (ör. 28.98 İstanbul için)" a

echo ""
echo "== Bitti. Değişikliklerin etkili olması için sunucuyu yeniden başlatın: bash ~/jarvis/mobil/termux-baslat.sh =="
