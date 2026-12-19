#!/data/data/com.termux/files/usr/bin/bash
# Jarvis'i Android'de (Termux) kurar. Bir kez çalıştırın:  bash termux-kur.sh
set -e

echo "==> Paketler kuruluyor (Node.js, git)…"
pkg update -y
pkg install -y nodejs-lts git

# Proje klasörü: bu betiğin bulunduğu yerin üst klasörü (repo kökü)
KOK="$(cd "$(dirname "$0")/.." && pwd)"
cd "$KOK"

echo "==> Sunucu bağımlılıkları kuruluyor…"
npm --prefix server install

echo "==> Arayüz bağımlılıkları kuruluyor ve derleniyor…"
npm --prefix web install
npm --prefix web run build

# Ayar dosyası: yoksa örnekten oluştur, port 8787 ve yalnızca telefon erişimi
if [ ! -f server/.env ]; then
  cp server/.env.example server/.env
  echo "server/.env oluşturuldu. Yapay zekâ anahtarınızı (AI_PROVIDER, AI_API_KEY) buraya ya da uygulamadaki Ayarlar → Beyin bölümüne girin."
fi

# Yapay zekâ anahtarı: bir kez sorulur ve server/.env'e yazılır (ücretsiz Gemini önerilir)
if ! grep -q '^AI_API_KEY=.\+' server/.env && [ -t 0 ]; then
  echo ""
  echo "Yapay zekâ servisi seçin: 1) gemini (ücretsiz, önerilen)  2) groq (ücretsiz)  3) atla (demo modu)"
  read -rp "Seçim [1]: " secim
  case "${secim:-1}" in
    2) saglayici=groq ;;
    3) saglayici="" ;;
    *) saglayici=gemini ;;
  esac
  if [ -n "$saglayici" ]; then
    read -rp "$saglayici API anahtarı: " anahtar
    if [ -n "$anahtar" ]; then
      sed -i "s|^AI_PROVIDER=.*|AI_PROVIDER=$saglayici|" server/.env
      sed -i "s|^AI_API_KEY=.*|AI_API_KEY=$anahtar|" server/.env
      echo "Anahtar kaydedildi."
    fi
  fi
fi

echo "==> Kurulum tamam. Sunucu şimdi başlatılıyor."
echo "Uygulamayı açın; kendiliğinden bağlanacak."
exec bash "$(dirname "$0")/termux-baslat.sh"
