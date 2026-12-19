// Optimize modu: canvas çözünürlüğünü düşürür, CSS animasyon ve bulanıklığı kapatır.
// Tercih localStorage'da tutulur; değişince sayfa yenilenir (canvas'lar yeniden boyutlanır).
const ANAHTAR = 'jarvis.perf'

export function perfAcik(): boolean {
  return localStorage.getItem(ANAHTAR) === 'lite'
}

if (perfAcik()) document.documentElement.classList.add('perf-lite')

function degistir() {
  localStorage.setItem(ANAHTAR, perfAcik() ? 'normal' : 'lite')
  location.reload()
}

const kok = document.createElement('div')
kok.id = 'perf-dugme'
document.body.appendChild(kok)

const dugme = document.createElement('button')
dugme.type = 'button'
dugme.textContent = perfAcik() ? '⚡ Optimize: AÇIK' : '⚡ Optimize'
dugme.title = 'Telefonda akıcılık için efektleri azaltır'
dugme.onclick = degistir
Object.assign(dugme.style, {
  position: 'fixed', right: '10px', bottom: 'calc(10px + env(safe-area-inset-bottom, 0px))', zIndex: '9999',
  font: '600 12px system-ui, sans-serif', padding: '7px 11px', borderRadius: '999px',
  border: '1px solid #1f7fd1', background: perfAcik() ? '#1f7fd1' : 'rgba(6,14,22,.85)',
  color: '#e8f6ff', opacity: '.85', cursor: 'pointer',
})
kok.appendChild(dugme)
