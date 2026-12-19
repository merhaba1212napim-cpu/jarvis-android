# Jarvis · Android (tamamen telefonda)

Jarvis sunucusu Termux'ta, uygulama onun arayüzünde çalışır.

1. Termux'u F-Droid'den kurun (Play Store sürümü güncel değil).
2. Projeyi telefona alın (git clone ya da zip açma).
3. Termux'ta: `bash mobil/termux-kur.sh` (bir kez)
4. Sunucuyu başlatın: `bash mobil/termux-baslat.sh`
5. Jarvis APK'sını kurun (GitHub Actions'taki `jarvis-debug-apk`) ve açın. Adres olarak `http://127.0.0.1:8787` hazır gelir.

Not: Mac'e özgü özellikler (SMS izleme, Chrome kontrolü, AppleScript) Android'de çalışmaz. Playwright tabanlı gündem taraması için tarayıcı kurulumu gerekir ve Termux'ta güvenilir değildir.

## Telefon açılınca otomatik başlatma

1. F-Droid'den **Termux:Boot** uygulamasını kurup bir kez açın.
2. Termux'ta: `mkdir -p ~/.termux/boot && cp ~/jarvis/mobil/termux-boot.sh ~/.termux/boot/jarvis.sh`

Hata kayıtları `~/jarvis-sunucu.log` dosyasına yazılır.
