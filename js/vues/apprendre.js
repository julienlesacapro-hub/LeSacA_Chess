import { CHAPITRES, LECONS } from '../donnees/lecons.js';
import { LEXIQUE } from '../donnees/lexique.js';
import { Chess, DEPART, echap } from '../noyau.js';
import { Echiquier } from '../echiquier.js';
import { S, garder, activite } from '../etat.js';
import { exercice, riche } from '../commun.js';

export const prochaine = () => LECONS.find(l => !S.lecons[l.id]);

export function apprendre(v) {
  const n = LECONS.filter(l => S.lecons[l.id]).length, p = prochaine();
  v.innerHTML = `<header class="tete"><h1>Leçons</h1><p>${n} sur ${LECONS.length} terminées. Suis l’ordre proposé, ou va directement au sujet qui t’intéresse.</p>
    <div class="jauge"><i style="width:${n / LECONS.length * 100}%"></i></div></header>
    ${CHAPITRES.map(c => `<section><h2>${c.nom}</h2><p class="sous">${c.niv}</p><ul class="liste">${c.lecons.map(l =>
      `<li><a href="#lecon-${l.id}" class="${p?.id === l.id ? 'suite' : ''}"><span>${l.nom}</span><em>${S.lecons[l.id] ? 'Terminée' : p?.id === l.id ? 'À suivre' : l.e.filter(x => x.q).length + ' exercice' + (l.e.filter(x => x.q).length > 1 ? 's' : '')}</em></a></li>`).join('')}</ul></section>`).join('')}
    <section><h2>Lexique</h2><p class="sous">${LEXIQUE.length} termes</p><input id="cherche" type="search" placeholder="Chercher un terme" aria-label="Chercher un terme"><dl id="lex"></dl></section>`;
  const lex = v.querySelector('#lex'), plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const montrer = q => { lex.innerHTML = LEXIQUE.filter(x => plat(x[0] + ' ' + x[1]).includes(plat(q))).map(([t, d, l]) => `<div><dt>${t}</dt><dd>${d}${l ? ` <a href="#lecon-${l}">Voir la leçon</a>` : ''}</dd></div>`).join('') || '<p>Aucun terme trouvé.</p>'; };
  v.querySelector('#cherche').oninput = e => montrer(e.target.value); montrer('');
}

export function lecon(v, id) {
  const l = LECONS.find(x => x.id === id); if (!l) { location.hash = 'apprendre'; return; }
  let i = 0, ex = null;
  v.innerHTML = `<a class="retour" href="#apprendre">Toutes les leçons</a><h1>${l.nom}</h1><div class="pas" aria-hidden="true">${l.e.map(() => '<i></i>').join('')}</div>
    <div class="plateau"><div class="zone"><div></div></div><div class="cote"><div class="texte"></div><div class="info" aria-live="polite"></div><div class="actions"></div></div></div>`;
  const [zone, texte, info, act] = ['.zone', '.texte', '.info', '.actions'].map(s => v.querySelector(s));
  const boutons = (ok, extra = '') => { act.innerHTML = `${i ? '<button data-a="av">Précédent</button>' : ''}${extra}<button class="fort" data-a="ap" ${ok ? '' : 'hidden'}>${i + 1 < l.e.length ? 'Continuer' : 'Terminer la leçon'}</button>`; };
  const valide = () => { act.querySelector('[data-a=ap]').hidden = false; act.querySelector('[data-a=ind]')?.remove(); act.querySelector('[data-a=ap]').focus({ preventScroll: true }); };
  function etape() {
    ex?.detruire(); ex = null; const x = l.e[i]; info.innerHTML = '';
    v.querySelectorAll('.pas i').forEach((d, j) => { d.className = j < i ? 'fait' : j === i ? 'ici' : ''; });
    zone.innerHTML = '<div></div>'; const z = zone.firstChild;
    texte.innerHTML = x.t ? `<p>${riche(x.t)}</p>` : `<p class="consigne">${riche(x.q)}</p>`;
    if (x.s) { boutons(false, '<button data-a="ind">Indice</button>'); ex = exercice(z, info, x, { fin: valide }); return; }
    const e = new Echiquier(z, { camp: 'w' }); e.poser(x.f || DEPART, { anim: false }); e.marquer({ cases: x.c || [], fleches: (x.fl || []).map(u => [u, 'idee']) });
    if (x.e) {
      boutons(false); let reste = [...x.e], n = 0; const ch = e.ch;
      const m = () => e.marquer({ etoiles: reste }); m();
      e.onCoup = u => {
        const c = new Chess(e.ch.fen(), { skipValidation: true }); c.move({ from: u.slice(0, 2), to: u.slice(2, 4) }); n++;
        reste = reste.filter(s => s !== u.slice(2, 4)); const f = c.fen().split(' '); f[1] = 'w'; e.poser(f.join(' '), { dernier: u }); m();
        info.innerHTML = reste.length ? `<p>${n} coup${n > 1 ? 's' : ''}. Encore ${reste.length} case${reste.length > 1 ? 's' : ''}.</p>` : `<div class="com bon"><p>Parcours terminé en ${n} coups${n <= x.e.length ? ' : c’est le minimum possible.' : `. Le minimum est ${x.e.length}.`}</p></div>`;
        if (!reste.length) { e.onCoup = null; valide(); }
      };
    } else if (x.choix) {
      boutons(false);
      info.innerHTML = `<div class="choix">${x.choix.map((c, j) => `<button data-c="${j}">${echap(c)}</button>`).join('')}</div>`;
      info.firstChild.onclick = ev => {
        const b = ev.target.closest('button'); if (!b) return; const ok = +b.dataset.c === x.r;
        info.querySelectorAll('button').forEach((d, j) => { d.disabled = true; if (j === x.r) d.classList.add('juste'); }); if (!ok) b.classList.add('faux');
        info.insertAdjacentHTML('beforeend', `<div class="com ${ok ? 'bon' : 'moyen'}"><p>${ok ? 'Exact. ' : 'Pas tout à fait. '}${riche(x.b)}</p></div>`); valide();
      };
    } else boutons(true);
  }
  act.onclick = ev => {
    const a = ev.target.closest('button')?.dataset.a;
    if (a === 'ind') ex?.indice();
    if (a === 'av') { i--; etape(); }
    if (a === 'ap') {
      if (++i < l.e.length) return etape();
      if (!S.lecons[l.id]) activite(5); S.lecons[l.id] = { t: Date.now() }; garder();
      const k = LECONS.indexOf(l), s = LECONS[k + 1]; ex?.detruire();
      v.innerHTML = `<div class="fini"><h1>Leçon terminée</h1><p>${l.nom}</p><div class="actions">${s ? `<a class="btn fort" href="#lecon-${s.id}">Suivante : ${s.nom}</a>` : ''}<a class="btn" href="#apprendre">Toutes les leçons</a></div></div>`;
    }
  };
  etape();
  return () => ex?.detruire();
}
