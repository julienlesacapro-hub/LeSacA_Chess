// Dessine le logo (le sac des applications LeSacA, un cavalier qui en sort à moitié) et les icônes.
// Usage : node outils/logo.mjs   (Playwright doit être disponible)
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const R = new URL('../', import.meta.url).pathname, sac = 'data:image/png;base64,' + fs.readFileSync(R + 'outils/logo/sac-vide.png').toString('base64');
// Bord du panneau avant du sac : tout ce qui est dessous repasse devant la pièce.
const AVANT = 'M280 425 Q512 491 744 425 L800 1024 L224 1024 Z';
const TETE = 'M62 420 C66 345 126 312 138 238 C116 252 92 254 74 268 C62 278 54 292 38 290 C16 288 4 270 6 248 C8 228 22 214 32 194 C44 168 48 136 68 108 C76 86 72 58 66 24 C92 34 112 50 126 72 L176 78 L170 98 L222 116 L210 137 L256 168 L240 189 L278 230 L257 248 L288 296 L265 310 L290 360 L268 372 L286 420 Z';
const cavalier = `<g transform="translate(362 88) scale(1.02)">
  <path d="${TETE}" transform="translate(12 12)" fill="#2b1405" opacity=".45" filter="url(#flou)"/>
  <path d="${TETE}" fill="url(#ivoire)" stroke="#14284a" stroke-width="13" stroke-linejoin="round"/>
  <g fill="none" stroke="#14284a" stroke-linecap="round" stroke-width="11"><path d="M138 114 C188 136 220 190 228 262 C232 300 230 340 232 372"/><path d="M140 236 C152 224 158 208 158 190"/><path d="M26 256 L50 250" stroke-width="9"/></g>
  <circle cx="102" cy="146" r="12" fill="#14284a"/><circle cx="34" cy="226" r="6" fill="#14284a"/>
</g>`;
const defs = `<defs><clipPath id="avant"><path d="${AVANT}"/></clipPath><filter id="flou" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><filter id="ombre" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
  <linearGradient id="ivoire" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3e6ea"/></linearGradient>
  <linearGradient id="fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f5fa3"/><stop offset=".5" stop-color="#174a87"/><stop offset="1" stop-color="#0b2b57"/></linearGradient></defs>`;
const dessin = `<image href="${sac}" width="1024" height="1024"/>${cavalier}
  <path d="M300 420 Q512 482 724 420" fill="none" stroke="#3a2210" stroke-width="22" opacity=".35" filter="url(#flou)"/>
  <image href="${sac}" width="1024" height="1024" clip-path="url(#avant)"/>`;
// Le sac occupe x 162-862 et y 39-888 dans l'image source : on le recentre.
const svg = (fond, e) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${defs}${fond ? '<rect width="1024" height="1024" fill="url(#fond)"/>' : ''}
  <g transform="translate(512 512) scale(${e}) translate(-512 -464)">${fond ? '<ellipse cx="512" cy="880" rx="290" ry="26" fill="#04122b" opacity=".55" filter="url(#ombre)"/>' : ''}${dessin}</g></svg>`;
const b = await chromium.launch();
for (const [nom, n, fond, e] of [['icone-512', 512, 1, .96], ['icone-192', 192, 1, .96], ['icone-180', 180, 1, .96], ['icone-32', 32, 1, 1.08], ['masque-512', 512, 1, .8], ['logo-160', 160, 0, 1.18]]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(`<style>body{margin:0;background:transparent}svg{display:block;width:${n}px;height:${n}px}</style>${svg(fond, e)}`);
  await p.waitForFunction(() => [...document.querySelectorAll('image')].length); await p.waitForTimeout(150);
  await p.screenshot({ path: `${R}icones/${nom}.png`, omitBackground: true }); await p.close();
}
await b.close();
