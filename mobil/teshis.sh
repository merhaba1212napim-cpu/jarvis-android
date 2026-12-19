#!/data/data/com.termux/files/usr/bin/bash
# Jarvis teşhis: sunucu, anahtar, internet ve Google API durumunu kontrol eder.
# Kullanım: bash ~/jarvis/mobil/teshis.sh
# Anahtarın tamamını ekrana yazmaz.
ENV="${JARVIS_ENV:-$HOME/jarvis/server/.env}"
PORT=8787
ok()    { echo "[ OK ] $*"; }
hata()  { echo "[HATA] $*"; }
uyari() { echo "[UYARI] $*"; }

echo "== Jarvis teşhis =="

command -v node >/dev/null 2>&1 && ok "node $(node -v)" || hata "node yok -> pkg install -y nodejs-lts"
command -v curl >/dev/null 2>&1 || pkg install -y curl >/dev/null 2>&1

# 1) Sunucu çalışıyor mu
CODE=$(curl -s -o /dev/null -m 5 -w '%{http_code}' "http://127.0.0.1:$PORT/")
if [ "$CODE" = "200" ]; then
  ok "sunucu çalışıyor (port $PORT)"
else
  hata "sunucu yanıt vermiyor -> cd ~/jarvis && bash mobil/termux-baslat.sh"
fi

# 2) .env ve anahtar
if [ ! -f "$ENV" ]; then
  hata ".env dosyası yok -> cd ~/jarvis/server && cp .env.example .env"
  echo "== Bitti =="; exit 1
fi
PROV=$(grep -E '^AI_PROVIDER=' "$ENV" | head -1 | cut -d= -f2- | tr -d '\r"'"'"' ')
KEY=$(grep -E '^AI_API_KEY=' "$ENV" | head -1 | cut -d= -f2- | tr -d '\r"'"'"' ')

if [ -z "$PROV" ]; then
  hata "AI_PROVIDER boş -> .env içine AI_PROVIDER=gemini yazın"
else
  ok "sağlayıcı: $PROV"
fi

if [ -z "$KEY" ]; then
  hata "AI_API_KEY boş, sunucu DEMO modunda çalışır -> anahtarı .env'e yazın"
  echo "== Bitti =="; exit 1
fi
ok "anahtar kayıtlı (${#KEY} karakter, başı: ${KEY:0:4}...)"

if [ "$PROV" = "gemini" ] && [ "${KEY:0:4}" != "AIza" ]; then
  uyari "Gemini anahtarları genelde AIza ile başlar. Bu anahtar başka bir servise ait olabilir."
fi

# 3) İnternet ve Google erişimi
if [ "$PROV" = "gemini" ]; then
  GCODE=$(curl -s -o /dev/null -m 10 -w '%{http_code}' https://generativelanguage.googleapis.com/)
  if [ "$GCODE" = "000" ]; then
    hata "Google'a ulaşılamıyor -> Wi-Fi yerine mobil veri deneyin, DNS/VPN'i kontrol edin"
    echo "== Bitti =="; exit 1
  fi
  ok "Google erişilebilir"

  # 4) Anahtar testi (anahtar URL'de değil, başlıkta gönderilir)
  AKOD=$(curl -s -o /tmp/jarvis_api.json -m 15 -w '%{http_code}' \
    -H "x-goog-api-key: $KEY" https://generativelanguage.googleapis.com/v1beta/models)
  MSG=$(grep -o '"message": *"[^"]*"' /tmp/jarvis_api.json 2>/dev/null | head -1 | sed 's/.*: *"//;s/"$//')
  case "$AKOD" in
    200) ok "anahtar geçerli" ;;
    400|401|403) hata "anahtar reddedildi ($AKOD) -> AI Studio'da yeni anahtar oluşturun. ${MSG}" ;;
    429) uyari "kota ya da hız limiti aşıldı -> birkaç dakika bekleyin. ${MSG}" ;;
    503) uyari "Google sunucusu yoğun (503) -> birkaç dakika sonra tekrar deneyin" ;;
    *)   uyari "beklenmeyen yanıt ($AKOD). ${MSG}" ;;
  esac
  rm -f /tmp/jarvis_api.json
else
  uyari "Bu teşhis Gemini için anahtar testi yapar. Sağlayıcı: $PROV"
fi

echo "== Bitti =="
