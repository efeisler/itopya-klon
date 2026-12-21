/**
 * Kategoriye özel ürün çizimleri (SVG). PDF'in izin verdiği "yapay zekayla üretilmiş örnek görseller".
 * Her kategori için 3 varyant: v=1 siyah/kırmızı, v=2 siyah/mavi, v=3 beyaz/RGB.
 * Gerçek fotoğraf konulursa (aynı ad, .jpg/.png/.webp) API onu tercih eder (bkz. server-api/src/lib/db.ts).
 */

interface Theme {
  body: string
  body2: string
  edge: string
  accent: string
  accent2: string
  text: string
}

const THEMES: Record<1 | 2 | 3, Theme> = {
  1: { body: '#1f2329', body2: '#2c323b', edge: '#0d0f12', accent: '#e11d48', accent2: '#fb7185', text: '#e5e7eb' },
  2: { body: '#1c2230', body2: '#283246', edge: '#0b0e15', accent: '#2563eb', accent2: '#60a5fa', text: '#e5e7eb' },
  3: { body: '#eceef2', body2: '#ffffff', edge: '#c4c8d0', accent: '#8b5cf6', accent2: '#22d3ee', text: '#374151' }
}

const defs = (t: Theme): string => `<defs>
<linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.body2}"/><stop offset="1" stop-color="${t.body}"/></linearGradient>
<linearGradient id="rgb" x1="0" x2="1"><stop offset="0" stop-color="${t.accent}"/><stop offset=".5" stop-color="${t.accent2}"/><stop offset="1" stop-color="${t.accent}"/></linearGradient>
<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3f4f6"/><stop offset=".5" stop-color="#9ca3af"/><stop offset="1" stop-color="#e5e7eb"/></linearGradient>
<linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f172a"/><stop offset=".55" stop-color="${t.accent}" stop-opacity=".55"/><stop offset="1" stop-color="#0f172a"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${t.accent2}" stop-opacity=".9"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
</defs>`

/** Merkezde dönen fan (göbek + kanatlar) */
function fan(cx: number, cy: number, r: number, t: Theme, ring = true): string {
  const blades = Array.from({ length: 7 }, (_, i) => {
    const a = (i * 360) / 7
    return `<path d="M0 0 C ${r * 0.25} ${-r * 0.35}, ${r * 0.75} ${-r * 0.45}, ${r * 0.88} ${-r * 0.12} C ${r * 0.6} ${-r * 0.05}, ${r * 0.3} ${r * 0.02}, 0 0Z" transform="rotate(${a})" fill="${t.edge}" opacity=".85"/>`
  }).join('')
  return `<g transform="translate(${cx} ${cy})">
${ring ? `<circle r="${r + 4}" fill="none" stroke="url(#rgb)" stroke-width="4"/>` : ''}
<circle r="${r}" fill="${t.body2}" opacity=".6"/>${blades}
<circle r="${r * 0.28}" fill="${t.body}" stroke="${t.edge}" stroke-width="2"/><circle r="${r * 0.12}" fill="${t.accent}"/></g>`
}

const shadow = (cx: number, cy: number, rx: number): string =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.08}" fill="#000" opacity=".12"/>`

type Draw = (t: Theme) => string

const ART: Record<string, Draw> = {
  'ekran-karti': (t) => `${shadow(200, 300, 170)}
<rect x="40" y="140" width="320" height="150" rx="14" fill="url(#bd)" stroke="${t.edge}" stroke-width="3"/>
<rect x="40" y="140" width="320" height="10" rx="5" fill="url(#rgb)"/>
${fan(120, 215, 52, t)}${fan(280, 215, 52, t)}
<rect x="60" y="290" width="150" height="12" fill="#c8a24a"/><rect x="355" y="160" width="12" height="110" fill="url(#metal)"/>`,

  islemci: (t) => `${shadow(200, 320, 130)}
<rect x="80" y="80" width="240" height="240" rx="10" fill="#14532d"/>
${Array.from({ length: 11 }, (_, i) => `<circle cx="${100 + i * 20}" cy="300" r="3" fill="#c8a24a"/><circle cx="${100 + i * 20}" cy="100" r="3" fill="#c8a24a"/>`).join('')}
<rect x="105" y="105" width="190" height="190" rx="12" fill="url(#metal)" stroke="#6b7280" stroke-width="2"/>
<text x="200" y="195" font-family="Arial" font-weight="800" font-size="30" fill="#374151" text-anchor="middle">CPU</text>
<rect x="150" y="215" width="100" height="6" rx="3" fill="${t.accent}"/>`,

  anakart: (t) => `${shadow(200, 340, 160)}
<rect x="60" y="50" width="280" height="290" rx="8" fill="${t.body}" stroke="${t.edge}" stroke-width="3"/>
<rect x="60" y="50" width="70" height="120" rx="6" fill="url(#bd)" stroke="url(#rgb)" stroke-width="2"/>
<rect x="150" y="75" width="90" height="90" rx="6" fill="url(#metal)"/><rect x="170" y="95" width="50" height="50" fill="#9ca3af"/>
${[0, 1, 2, 3].map((i) => `<rect x="${262 + i * 16}" y="65" width="8" height="140" rx="2" fill="${t.body2}" stroke="${t.accent}" stroke-width="1"/>`).join('')}
<rect x="90" y="215" width="220" height="12" rx="3" fill="url(#metal)"/><rect x="90" y="265" width="220" height="12" rx="3" fill="${t.body2}"/>
<rect x="250" y="290" width="70" height="40" rx="6" fill="url(#bd)" stroke="url(#rgb)" stroke-width="2"/>`,

  ram: (t) => `${shadow(200, 320, 170)}
${[0, 1].map((k) => `<g transform="translate(0 ${k * 70})">
<rect x="40" y="140" width="320" height="90" rx="6" fill="url(#bd)" stroke="${t.edge}" stroke-width="2"/>
<path d="M40 140 h320 v18 h-320z" fill="url(#rgb)"/>
<path d="M60 175 l40 -12 l40 12 l40 -12 l40 12 l40 -12 l40 12" fill="none" stroke="${t.accent}" stroke-width="3"/>
${Array.from({ length: 30 }, (_, i) => `<rect x="${50 + i * 10}" y="226" width="6" height="10" fill="#c8a24a"/>`).join('')}</g>`).join('')}`,

  ssd: (t) => `${shadow(200, 270, 170)}
<rect x="30" y="160" width="340" height="90" rx="8" fill="#14532d"/>
<rect x="60" y="150" width="270" height="105" rx="8" fill="url(#bd)" stroke="${t.edge}" stroke-width="2"/>
<rect x="60" y="150" width="270" height="8" rx="4" fill="url(#rgb)"/>
<text x="195" y="215" font-family="Arial" font-weight="800" font-size="26" fill="${t.text}" text-anchor="middle">NVMe M.2</text>
${Array.from({ length: 8 }, (_, i) => `<rect x="${336 + (i % 2) * 0}" y="${168 + i * 9}" width="26" height="5" fill="#c8a24a"/>`).join('')}
<circle cx="45" cy="205" r="9" fill="#0b0e15" stroke="#c8a24a" stroke-width="3"/>`,

  'islemci-sogutucular': (t) => `${shadow(200, 340, 140)}
${Array.from({ length: 16 }, (_, i) => `<rect x="${92 + i * 14}" y="70" width="8" height="220" fill="url(#metal)"/>`).join('')}
<rect x="80" y="60" width="240" height="20" rx="6" fill="url(#bd)"/><rect x="80" y="60" width="240" height="5" fill="url(#rgb)"/>
<rect x="90" y="90" width="150" height="150" rx="10" fill="url(#bd)" opacity=".95"/>${fan(165, 165, 62, t)}
<rect x="130" y="290" width="140" height="40" rx="6" fill="url(#metal)"/>`,

  powersupply: (t) => `${shadow(200, 320, 160)}
<path d="M60 120 l40 -40 h240 l-40 40z" fill="${t.body2}"/><path d="M300 120 l40 -40 v200 l-40 40z" fill="${t.edge}"/>
<rect x="60" y="120" width="240" height="200" rx="6" fill="url(#bd)" stroke="${t.edge}" stroke-width="2"/>
${fan(180, 220, 72, t)}
<text x="180" y="145" font-family="Arial" font-weight="700" font-size="16" fill="${t.text}" text-anchor="middle">80+ GOLD</text>`,

  'bilgisayar-kasalari': (t) => `${shadow(200, 360, 140)}
<path d="M90 40 h200 l30 20 v300 h-230z" fill="${t.edge}"/>
<rect x="90" y="40" width="200" height="320" rx="8" fill="url(#bd)" stroke="${t.edge}" stroke-width="3"/>
<rect x="105" y="58" width="170" height="284" rx="6" fill="#0f172a" opacity="${t.body === '#eceef2' ? '.12' : '.55'}" stroke="url(#rgb)" stroke-width="2"/>
${fan(190, 110, 34, t)}${fan(190, 195, 34, t)}${fan(190, 280, 34, t)}
<rect x="96" y="44" width="4" height="312" fill="url(#rgb)"/>`,

  'gaming-pc': (t) => `${shadow(200, 360, 150)}
<rect x="85" y="40" width="210" height="320" rx="8" fill="url(#bd)" stroke="${t.edge}" stroke-width="3"/>
<rect x="100" y="56" width="180" height="288" rx="6" fill="url(#screen)" opacity=".9"/>
<circle cx="190" cy="200" r="120" fill="url(#glow)" opacity=".35"/>
<rect x="115" y="215" width="150" height="40" rx="6" fill="${t.body}" stroke="url(#rgb)" stroke-width="2"/>
${fan(150, 110, 28, t)}${fan(230, 110, 28, t)}
<rect x="120" y="290" width="140" height="40" rx="6" fill="${t.body2}"/>`,

  notebook: (t) => `${shadow(200, 330, 175)}
<path d="M95 70 h210 a10 10 0 0 1 10 10 v170 h-230 v-170 a10 10 0 0 1 10 -10z" fill="${t.edge}"/>
<rect x="100" y="78" width="200" height="164" rx="4" fill="url(#screen)"/>
<path d="M50 250 h300 l20 60 h-340z" fill="url(#bd)" stroke="${t.edge}" stroke-width="2"/>
${Array.from({ length: 3 }, (_, r) => Array.from({ length: 12 }, (_, c) => `<rect x="${78 + c * 21 - r * 4}" y="${258 + r * 13}" width="16" height="9" rx="2" fill="${t.edge}" stroke="url(#rgb)" stroke-width=".7"/>`).join('')).join('')}
<rect x="170" y="300" width="60" height="6" rx="3" fill="${t.edge}"/>`,

  monitor: (t) => `${shadow(200, 345, 120)}
<rect x="30" y="60" width="340" height="200" rx="10" fill="${t.edge}"/>
<rect x="38" y="68" width="324" height="180" rx="4" fill="url(#screen)"/>
<path d="M60 230 C 140 150, 230 210, 340 110" fill="none" stroke="${t.accent2}" stroke-width="3" opacity=".7"/>
<rect x="185" y="260" width="30" height="60" fill="url(#bd)"/><path d="M120 340 q80 -30 160 0z" fill="url(#bd)"/>
<rect x="30" y="256" width="340" height="4" fill="url(#rgb)"/>`,

  klavye: (t) => `${shadow(200, 290, 185)}
<rect x="20" y="140" width="360" height="140" rx="12" fill="url(#bd)" stroke="${t.edge}" stroke-width="3"/>
<rect x="20" y="272" width="360" height="6" rx="3" fill="url(#rgb)"/>
${Array.from({ length: 5 }, (_, r) => Array.from({ length: 15 }, (_, c) => `<rect x="${32 + c * 23}" y="${152 + r * 23}" width="19" height="19" rx="3" fill="${t.body2}" stroke="${r % 2 ? t.accent : t.accent2}" stroke-width="1"/>`).join('')).join('')}`,

  mouse: (t) => `${shadow(200, 330, 80)}
<path d="M200 70 C 280 70, 300 150, 295 230 C 290 300, 250 330, 200 330 C 150 330, 110 300, 105 230 C 100 150, 120 70, 200 70Z" fill="url(#bd)" stroke="${t.edge}" stroke-width="3"/>
<path d="M200 70 v100" stroke="${t.edge}" stroke-width="3"/><rect x="192" y="100" width="16" height="36" rx="8" fill="${t.edge}" stroke="url(#rgb)" stroke-width="2"/>
<path d="M135 270 C 160 300, 240 300, 265 270" fill="none" stroke="url(#rgb)" stroke-width="5"/>`,

  kulaklik: (t) => `${shadow(200, 340, 130)}
<path d="M95 220 C 95 90, 305 90, 305 220" fill="none" stroke="${t.edge}" stroke-width="22"/>
<path d="M95 220 C 95 90, 305 90, 305 220" fill="none" stroke="url(#bd)" stroke-width="14"/>
<rect x="60" y="190" width="80" height="120" rx="34" fill="url(#bd)" stroke="${t.edge}" stroke-width="3"/>
<rect x="260" y="190" width="80" height="120" rx="34" fill="url(#bd)" stroke="${t.edge}" stroke-width="3"/>
<circle cx="100" cy="250" r="22" fill="none" stroke="url(#rgb)" stroke-width="5"/><circle cx="300" cy="250" r="22" fill="none" stroke="url(#rgb)" stroke-width="5"/>
<path d="M70 280 q-30 40 20 60" fill="none" stroke="${t.edge}" stroke-width="6"/>`,

  'oyuncu-koltuklari': (t) => `${shadow(200, 370, 110)}
<path d="M145 40 h110 a20 20 0 0 1 20 20 v170 h-150 v-170 a20 20 0 0 1 20 -20z" fill="url(#bd)" stroke="${t.edge}" stroke-width="3"/>
<path d="M165 60 v160 M235 60 v160" stroke="${t.accent}" stroke-width="10"/>
<rect x="175" y="70" width="50" height="24" rx="10" fill="${t.edge}"/>
<rect x="115" y="225" width="170" height="40" rx="14" fill="url(#bd)" stroke="${t.edge}" stroke-width="3"/>
<rect x="100" y="185" width="22" height="70" rx="6" fill="${t.edge}"/><rect x="278" y="185" width="22" height="70" rx="6" fill="${t.edge}"/>
<rect x="193" y="265" width="14" height="60" fill="url(#metal)"/>
<path d="M120 345 L200 325 L280 345 M200 325 L200 355" stroke="${t.edge}" stroke-width="8" stroke-linecap="round"/>
${[120, 200, 280].map((x) => `<circle cx="${x}" cy="${x === 200 ? 358 : 348}" r="8" fill="${t.edge}"/>`).join('')}`
}

/** 400×400 ürün görseli; bilinmeyen kategori için genel kutu */
export function productSvg(categorySlug: string, variant: 1 | 2 | 3): string {
  const t = THEMES[variant]
  const draw = ART[categorySlug]
  const body = draw ? draw(t) : `<rect x="90" y="90" width="220" height="220" rx="20" fill="url(#bd)"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${defs(t)}<rect width="400" height="400" fill="#ffffff"/>${body}</svg>`
}


const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** Ana sayfa küçük kategori kutusu (3:2): solda ad, sağda ürün çizimi */
export function categoryTileSvg(categorySlug: string, name: string, color: string): string {
  const t = THEMES[1]
  const draw = ART[categorySlug]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">${defs(t)}
<defs><linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#0b0e15"/></linearGradient></defs>
<rect width="600" height="400" fill="url(#tile)"/><circle cx="430" cy="200" r="190" fill="#ffffff" opacity=".07"/>
<g transform="translate(250 40) scale(.8)">${draw ? draw(THEMES[3]) : ''}</g>
<text x="40" y="330" font-family="Arial" font-weight="800" font-size="40" fill="#fff">${esc(name)}</text>
<rect x="40" y="350" width="60" height="6" rx="3" fill="#ff6a00"/></svg>`
}

/**
 * Kampanya / hero banner'ı. viewBox 1200×560; içerik y=140–420 "güvenli alanında" durur,
 * böylece 2:1 (masaüstü hero), 3:1 (mobil) ve 4:1 (kampanya sayfası) kırpmalarında yazı kesilmez.
 */
export function bannerSvg(title: string, sub: string, color: string, artSlug: string): string {
  const t = THEMES[1]
  const draw = ART[artSlug]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560">${defs(t)}
<defs><linearGradient id="bn" x1="0" x2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#ff6a00"/></linearGradient></defs>
<rect width="1200" height="560" fill="url(#bn)"/>
<circle cx="900" cy="280" r="260" fill="#fff" opacity=".08"/><circle cx="900" cy="280" r="180" fill="#fff" opacity=".08"/>
<g transform="translate(800 150) scale(.65)">${draw ? draw(THEMES[3]) : ''}</g>
<text x="80" y="275" font-family="Arial" font-weight="800" font-size="${title.length > 22 ? 44 : 58}" fill="#fff">${esc(title)}</text>
<text x="80" y="335" font-family="Arial" font-size="30" fill="#fff" opacity=".92">${esc(sub)}</text>
<rect x="80" y="370" width="190" height="50" rx="25" fill="#fff"/><text x="175" y="403" font-family="Arial" font-weight="700" font-size="22" fill="#1b1f3b" text-anchor="middle">Hemen İncele</text></svg>`
}
