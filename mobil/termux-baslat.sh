#!/data/data/com.termux/files/usr/bin/bash
# Jarvis sunucusunu başlatır. Uygulama http://127.0.0.1:8787 adresine bağlanır.
KOK="$(cd "$(dirname "$0")/.." && pwd)"
cd "$KOK"

# Telefon uyku moduna geçince sunucu durmasın (Termux bildirimi çıkar)
command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock || true

echo "Jarvis sunucusu başlatılıyor (http://127.0.0.1:8787). Durdurmak için Ctrl+C."
npm --prefix server start
