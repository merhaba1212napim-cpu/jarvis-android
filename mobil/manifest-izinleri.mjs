// Android manifest'ine Jarvis'in ihtiyaç duyduğu izinleri ekler (mikrofon, kamera, ağ).
// CI'da `cap add android` sonrası çalışır; zaten varsa dokunmaz.
import fs from 'node:fs';

const yol = 'android/app/src/main/AndroidManifest.xml';
if (!fs.existsSync(yol)) {
  console.error(`Bulunamadı: ${yol} (önce "npx cap add android" çalıştırın)`);
  process.exit(1);
}

let xml = fs.readFileSync(yol, 'utf8');

const izinler = [
  'android.permission.INTERNET',
  'android.permission.ACCESS_NETWORK_STATE',
  'android.permission.RECORD_AUDIO',
  'android.permission.MODIFY_AUDIO_SETTINGS',
  'android.permission.CAMERA',
  'android.permission.WAKE_LOCK',
];
const eksik = izinler.filter(i => !xml.includes(i));
const satirlar = eksik.map(i => `    <uses-permission android:name="${i}" />`);
if (!xml.includes('android.hardware.camera')) {
  satirlar.push('    <uses-feature android:name="android.hardware.camera" android:required="false" />');
}
if (satirlar.length) xml = xml.replace(/^(\s*)<application[\s>]/m, (m, girinti) => `${satirlar.join('\n')}\n\n${girinti}${m.trimStart()}`);

// Yerel ağdaki http sunucusu (ör. 192.168.x.x) için düz metin trafiğe izin ver
if (!xml.includes('usesCleartextTraffic')) {
  xml = xml.replace(/<application(\s)/, '<application$1android:usesCleartextTraffic="true"$1');
}

fs.writeFileSync(yol, xml);
console.log(`Manifest güncellendi (${eksik.length} izin eklendi).`);
