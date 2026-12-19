#!/data/data/com.termux/files/usr/bin/bash
# Telefon açılınca Jarvis sunucusunu kendiliğinden başlatır.
# Gerekli: F-Droid'den "Termux:Boot" uygulaması, bir kez açılmalı.
# Kurulum: bu dosyayı ~/.termux/boot/ içine kopyalayın:
#   mkdir -p ~/.termux/boot && cp ~/jarvis/mobil/termux-boot.sh ~/.termux/boot/jarvis.sh
sleep 15
cd "$HOME/jarvis" || exit 1
termux-wake-lock 2>/dev/null
npm --prefix server start >> "$HOME/jarvis-sunucu.log" 2>&1
