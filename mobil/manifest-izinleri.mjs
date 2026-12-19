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

// Ana aktivite: yatay ekran. Capacitor şablonunda configChanges zaten var, tekrar eklenmez (XML hatası olur).
const aktiviteMatch = xml.match(/<activity\b[^>]*android:name="\.MainActivity"[^>]*>/);
if (aktiviteMatch && !aktiviteMatch[0].includes('android:screenOrientation')) {
  const yeni = aktiviteMatch[0].replace(/>$/, ' android:screenOrientation="sensorLandscape">');
  xml = xml.replace(aktiviteMatch[0], yeni);
}

fs.writeFileSync(yol, xml);
console.log(`Manifest güncellendi (${eksik.length} izin eklendi).`);

// MainActivity.java: tam ekran (immersive) modu
const javaKok = 'android/app/src/main/java';
function bulJava(dir) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const yolu = `${dir}/${d.name}`;
    if (d.isDirectory()) { const r = bulJava(yolu); if (r) return r; }
    else if (d.name === 'MainActivity.java') return yolu;
  }
  return null;
}
const mainJava = fs.existsSync(javaKok) ? bulJava(javaKok) : null;
if (mainJava) {
  let java = fs.readFileSync(mainJava, 'utf8');
  if (!java.includes('SYSTEM_UI_FLAG_IMMERSIVE_STICKY')) {
    if (!java.includes('import android.view.View;')) {
      java = java.replace(/^(package [^;]+;)/m, '$1\n\nimport android.view.View;');
    }
    const govde = `public class MainActivity extends BridgeActivity {
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }
}`;
    java = java.replace(/public class MainActivity extends BridgeActivity\s*\{[\s\S]*?\n\}/, govde);
    fs.writeFileSync(mainJava, java);
    console.log('MainActivity tam ekran olarak ayarlandı.');
  }
} else {
  console.log('MainActivity.java bulunamadı, tam ekran atlandı.');
}
