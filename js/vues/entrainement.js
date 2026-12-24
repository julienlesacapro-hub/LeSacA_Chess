import { Chess, autre, sanFr, uci, jouer, echap } from '../noyau.js';
import { Echiquier } from '../echiquier.js';
import { S, garder, activite, programmer, dues, jour } from '../etat.js';
import { exercice, attendre, analyser } from '../commun.js';
import { commenter, expliquer } from '../tactique.js';
import { PROBLEMES } from '../donnees/problemes.js';
import { OUVERTURES } from '../donnees/ouvertures.js';
import { FINALES } from '../donnees/finales.js';

export const THEMES = {
  'mat-en-1': 'Mat en 1', 'mat-en-2': 'Mat en 2', 'mat-en-3': 'Mat en 3', 'mat-en-4': 'Mat en 4', 'mat-en-5': 'Mat en 5', 'mat-couloir': 'Mat du couloir', 'mat-etouffe': 'Mat à l’étouffée',
  fourchette: 'Fourchette', clouage: 'Clouage', enfilade: 'Enfilade', decouverte: 'Attaque à la découverte', 'echec-double': 'Échec double', deviation: 'Déviation', attraction: 'Attraction',
  'suppression-defenseur': 'Suppression du défenseur', sacrifice: 'Sacrifice', 'piece-piegee': 'Pièce piégée', promotion: 'Promotion', finale: 'Finales', 'piece-en-prise': 'Pièce en prise',
};
export const DIFF = ['', 'Très facile', 'Facile', 'Moyen', 'Difficile', 'Très difficile'];
const lien = (href, t, d, e = '') => `<li><a href="#${href}"><span>${t}<small>${d}</small></span><em>${e}</em></a></li>`;

export function menu(v) {
  const n = dues().length;
  v.innerHTML = `<header class="tete"><h1>S’entraîner</h1><p>Des séances courtes et régulières valent mieux qu’une longue. Commence par les révisions du jour.</p></header><ul class="liste grande">
    ${lien('revisions', 'Révisions du jour', 'Tes erreurs et exercices ratés reviennent à intervalles croissants.', n ? n + ' à revoir' : 'À jour')}
    ${lien('tactique', 'Problèmes tactiques', PROBLEMES.length + ' positions, difficulté adaptée à tes résultats ou thème au choix.', Object.keys(S.pb).length + ' vus')}
    ${lien('ouvertures', 'Ouvertures', 'Apprends les coups et surtout les raisons, puis récite-les.', OUVERTURES.length + ' ouvertures')}
    ${lien('finales', 'Finales', 'Joue des positions types contre le moteur, avec un objectif précis.', Object.keys(S.fin).length + ' sur ' + FINALES.length)}
    ${lien('coordonnees', 'Coordonnées', 'Trouve les cases le plus vite possible.', S.coord ? 'Record ' + S.coord : '')}</ul>`;
}

/* ---------- Problèmes ---------- */
const cadre = (titre, retour = 'entrainement') => `<a class="retour" href="#${retour}">Retour</a><h1 class="petit">${titre}</h1><div class="plateau"><div class="zone"><div></div></div><div class="cote"><div class="texte"></div><div class="info" aria-live="polite"></div><div class="actions"></div></div></div>`;
export const problemeId = p => p.f.split(' ').slice(0, 2).join(' ');
function choisirProbleme(theme) {
  let l = PROBLEMES; if (theme) l = l.filter(p => p.t.includes(theme));
  const neufs = l.filter(p => !S.pb[problemeId(p)]), src = neufs.length ? neufs : l;
  const cible = S.niv.v, note = p => Math.abs(p.n - cible) + Math.random() * .9;
  return src.map(p => [note(p), p]).sort((a, b) => a[0] - b[0])[0]?.[1];
}
/** Trait, pour l'énoncé. */
const enonce = p => { const m = p.t.find(t => t.startsWith('mat-en-')); return `${p.f.split(' ')[1] === 'w' ? 'Les Blancs' : 'Les Noirs'} jouent et ${m ? 'matent en ' + m.slice(7) : 'gagnent du matériel'}.`; };

export function tactique(v) {
  let theme = '', ex, p; const suite = [0, 0];
  v.innerHTML = cadre('Problèmes tactiques'); const [zone, texte, info, act] = ['.zone', '.texte', '.info', '.actions'].map(s => v.querySelector(s));
  const dispo = Object.entries(THEMES).map(([k, t]) => [k, t, PROBLEMES.filter(x => x.t.includes(k)).length]).filter(x => x[2]);
  v.querySelector('.plateau').insertAdjacentHTML('beforebegin', `<label class="filtre">Thème <select id="theme"><option value="">Mélangés, à mon niveau</option>${dispo.map(([k, t, n]) => `<option value="${k}">${t} (${n})</option>`).join('')}</select></label>`);
  function nouveau() {
    ex?.detruire(); p = choisirProbleme(theme); zone.innerHTML = '<div></div>';
    texte.innerHTML = `<p class="consigne">${enonce(p)}</p><p class="sous">Difficulté estimée : ${DIFF[p.n].toLowerCase()}. Séance : ${suite[0]} réussi${suite[0] > 1 ? 's' : ''} sur ${suite[1]}.</p>`;
    act.innerHTML = '<button data-a="ind">Indice</button><button data-a="suiv">Passer</button>';
    ex = exercice(zone.firstChild, info, { f: p.f, s: p.s, dernier: p.d }, { fin: r => {
      suite[1]++; if (r.propre) suite[0]++; const id = problemeId(p);
      S.niv = { v: Math.max(1, Math.min(5, S.niv.v + (r.propre ? .15 : -.2) * (r.propre ? (p.n >= S.niv.v - .5 ? 1 : .3) : (p.n <= S.niv.v + .5 ? 1 : .3)))), t: Date.now() };
      S.pb[id] = { ok: r.propre ? 1 : 0, t: Date.now() };
      if (!r.propre) S.rev[id] = programmer({ f: p.f, s: p.s, d: p.d, src: 'Problème tactique' }, false);
      activite(2); garder();
      info.insertAdjacentHTML('beforeend', `<p class="etiq">${p.t.filter(t => THEMES[t]).map(t => `<span>${THEMES[t]}</span>`).join('')}</p>${r.propre ? '' : '<p class="note">Ce problème reviendra dans tes révisions.</p>'}`);
      act.innerHTML = '<button class="fort" data-a="suiv">Problème suivant</button>'; act.firstChild.focus({ preventScroll: true });
    } });
  }
  act.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'ind') ex.indice(); if (a === 'suiv') nouveau(); };
  v.querySelector('#theme').onchange = e => { theme = e.target.value; nouveau(); };
  nouveau(); return () => ex?.detruire();
}

export function revisions(v) {
  let ex; v.innerHTML = cadre('Révisions'); const [zone, texte, info, act] = ['.zone', '.texte', '.info', '.actions'].map(s => v.querySelector(s));
  function suivant() {
    ex?.detruire(); const l = dues();
    if (!l.length) {
      const pro = Object.values(S.rev).filter(r => !r.fini).map(r => r.due).sort()[0];
      v.innerHTML = `<div class="fini"><h1>Rien à revoir aujourd’hui</h1><p>${pro ? `Prochaine révision le ${new Date(pro + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}.` : 'Les exercices ratés et les erreurs de tes parties analysées arriveront ici.'}</p><div class="actions"><a class="btn fort" href="#tactique">Résoudre des problèmes</a><a class="btn" href="#jouer">Jouer une partie</a></div></div>`; return;
    }
    const [id, r] = l[0]; zone.innerHTML = '<div></div>';
    texte.innerHTML = `<p class="consigne">${r.f.split(' ')[1] === 'w' ? 'Les Blancs' : 'Les Noirs'} jouent. Trouve le meilleur coup.</p><p class="sous">${echap(r.src || '')}. Encore ${l.length} à revoir.</p>`;
    act.innerHTML = '<button data-a="ind">Indice</button>';
    ex = exercice(zone.firstChild, info, { f: r.f, s: r.s, dernier: r.d }, { fin: x => {
      programmer(r, x.propre); if (x.propre && r.b >= 5) r.fini = 1; S.rev[id] = r; if (!x.propre) r.due = jour(1); activite(2); garder();
      info.insertAdjacentHTML('beforeend', `<p class="note">${r.fini ? 'Acquis : cet exercice ne reviendra plus.' : 'Prochaine révision le ' + new Date(r.due + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + '.'}</p>`);
      act.innerHTML = '<button class="fort" data-a="suiv">Continuer</button>'; act.firstChild.focus({ preventScroll: true });
    } });
  }
  act.onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'ind') ex.indice(); if (a === 'suiv') suivant(); };
  suivant(); return () => ex?.detruire();
}

/* ---------- Ouvertures ---------- */
export function ouvertures(v) {
  const bloc = (c, t) => `<section><h2>${t}</h2><ul class="liste">${OUVERTURES.filter(o => o.camp === c).sort((a, b) => a.niv - b.niv).map(o => {
    const f = o.lignes.filter((l, i) => S.ouv[o.id + i]).length; return lien('ouverture-' + o.id, o.nom, ['', 'Débutant', 'Intermédiaire', 'Avancé'][o.niv] + ', ' + o.eco, f ? `${f} sur ${o.lignes.length}` : ''); }).join('')}</ul></section>`;
  v.innerHTML = `<a class="retour" href="#entrainement">Retour</a><header class="tete"><h1>Ouvertures</h1><p>Au début, une ouverture avec les Blancs et une réponse à e4 et à d4 suffisent. Suggestion : italienne, 1…e5 et 1…d5.</p></header>${bloc('w', 'Avec les Blancs')}${bloc('b', 'Avec les Noirs')}`;
}
export function ouverture(v, id) {
  const o = OUVERTURES.find(x => x.id === id); if (!o) { location.hash = 'ouvertures'; return; }
  let li = 0, i = 0, test = false, fautes = 0, viv = true, tour = 0;
  v.innerHTML = `<a class="retour" href="#ouvertures">Toutes les ouvertures</a><h1>${o.nom}</h1><p class="chapo">${o.idee}</p><div class="segments" id="lig">${o.lignes.map((l, j) => `<label><input type="radio" name="lig" value="${j}" ${j ? '' : 'checked'}><span>${l.nom}</span></label>`).join('')}</div>
  <div class="plateau"><div class="zone"><div></div></div><div class="cote"><div class="info" aria-live="polite"></div><div class="actions"></div><ol class="coups"></ol><h2>Plans</h2><ul class="plans">${o.plans.map(p => `<li>${p}</li>`).join('')}</ul></div></div>`;
  const info = v.querySelector('.info'), act = v.querySelector('.actions'), ech = new Echiquier(v.querySelector('.zone > div'), { camp: o.camp, onCoup: essai });
  const L = () => o.lignes[li].coups, pos = n => { const c = new Chess(); let m; for (let k = 0; k < n; k++) m = c.move(L()[k].san); return [c, m]; };
  function vue() {
    const [c, m] = pos(i), n = L()[i]; ech.poser(c.fen(), { dernier: m && uci(m) }); ech.actif = test && c.turn() === o.camp;
    v.querySelector('.coups').innerHTML = L().map((x, k) => (k % 2 ? '' : '<li>') + (test && k >= i ? '<button disabled>…</button>' : `<button data-i="${k + 1}" class="${k + 1 === i ? 'vu' : ''}">${sanFr(x.san)}</button>`) + (k % 2 || k === L().length - 1 ? '</li>' : '')).join('');
    if (test) act.innerHTML = '<button data-a="ind">Montrer le coup</button><button data-a="etude">Revenir à l’étude</button>';
    else act.innerHTML = `<button data-a="av" ${i ? '' : 'disabled'}>Précédent</button><button class="fort" data-a="ap" ${n ? '' : 'disabled'}>Suivant</button><button ${n ? '' : 'class="fort"'} data-a="test">Me tester</button>`;
    if (!test) {
      const d = i && L()[i - 1], av = i && pos(i - 1)[0].fen();
      info.innerHTML = i ? `<div class="com neutre"><p class="t">${c.turn() === 'b' ? 'Blancs' : 'Noirs'} : <span class="san">${sanFr(d.san)}</span></p><p>${d.c || expliquer(av, uci(m), 1)[0] || 'Coup habituel de la variante.'}</p></div>` : '<p>Fais défiler les coups avec « Suivant » en lisant l’idée de chacun, puis teste-toi.</p>';
    }
  }
  async function auto() {
    const t = tour; if (i >= L().length) return fini(); vue(); if (pos(i)[0].turn() !== o.camp) { await attendre(600); if (!viv || t !== tour) return; i++; if (i >= L().length) return fini(); vue(); }
  }
  function fini() {
    vue(); ech.actif = false; const k = o.id + li; if (!fautes) S.ouv[k] = { t: Date.now() }; activite(3); garder(); test = false;
    vue(); info.innerHTML = `<div class="com ${fautes ? 'moyen' : 'bon'}"><p class="t">${fautes ? `Variante terminée avec ${fautes} erreur${fautes > 1 ? 's' : ''} ou aide${fautes > 1 ? 's' : ''}.` : 'Variante récitée sans faute.'}</p><p>Et ensuite ? Relis les plans : c’est eux qui te guideront quand l’adversaire sortira de la théorie.</p></div>`;
  }
  async function essai(u) {
    const [c] = pos(i), at = c.move(L()[i].san), avant = at.before;
    if (uci(at) === u) { i++; info.innerHTML = `<div class="com bon"><p><span class="san">${sanFr(at.san)}</span> ${L()[i - 1].c || 'Exact.'}</p></div>`; tour++; return auto(); }
    fautes++; const t = ++tour, x = new Chess(avant), m = jouer(x, u); ech.poser(x.fen(), { dernier: u }); ech.actif = false; info.innerHTML = '<p class="pense">Je compare avec la théorie…</p>';
    let txt = '';
    try { const [a, b] = await Promise.all([analyser(avant), x.isGameOver() ? null : analyser(x.fen())]); const r = commenter(avant, u, a, b); txt = r.perte < 5 ? 'Le coup est jouable, mais ce n’est pas cette variante.' : r.points.map(echap).join(' '); } catch { /* sans moteur */ }
    if (!viv || t !== tour) return; info.innerHTML = `<div class="com moyen"><p><span class="san">${sanFr(m.san)}</span> n’est pas le coup attendu. ${txt}</p></div>`; await attendre(900); if (viv && t === tour) vue();
  }
  v.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (b.dataset.i && !test) { i = +b.dataset.i; vue(); }
    if (a === 'av') { i--; vue(); } if (a === 'ap') { i++; vue(); }
    if (a === 'test') { test = true; i = 0; fautes = 0; tour++; info.innerHTML = '<p>À toi : joue les coups de mémoire.</p>'; auto(); }
    if (a === 'etude') { test = false; i = 0; tour++; vue(); }
    if (a === 'ind') { fautes++; const m = pos(i)[0].move(L()[i].san); if (m.color === o.camp) ech.marquer({ fleches: [[uci(m), 'bien']] }); }
  };
  v.querySelector('#lig').onchange = e => { li = +e.target.value; i = 0; test = false; tour++; vue(); };
  vue(); return () => { viv = false; };
}

/* ---------- Finales ---------- */
export function finales(v) {
  v.innerHTML = `<a class="retour" href="#entrainement">Retour</a><header class="tete"><h1>Finales</h1><p>Le moteur défend à pleine force. Le coach commente chacun de tes coups.</p></header>
  ${[1, 2, 3, 4].map(n => `<section><h2>${['', 'Débuter', 'Progresser', 'Maîtriser', 'Expert'][n]}</h2><ul class="liste">${FINALES.filter(f => f.niv === n).map(f => lien('finale-' + f.id, f.nom, f.but === 'gain' ? 'Objectif : gagner' : 'Objectif : faire nulle', S.fin[f.id] ? 'Réussie' : '')).join('')}</ul></section>`).join('')}`;
}

/* ---------- Coordonnées ---------- */
export function coordonnees(v) {
  let cible, pts = 0, fin = 0, timer, camp = 'w';
  v.innerHTML = cadre('Coordonnées'); const [texte, info, act] = ['.texte', '.info', '.actions'].map(s => v.querySelector(s));
  const e = new Echiquier(v.querySelector('.zone > div'), { onCase: s => { if (!fin) return; const ok = s === cible; if (ok) { pts++; tirer(); } e.marquer(ok ? { cases: [s] } : { danger: [s] }); } });
  e.poser('8/8/8/8/8/8/8/8 w - - 0 1', { anim: false }); e.el.classList.add('muet');
  const tirer = () => { let n; do n = 'abcdefgh'[Math.random() * 8 | 0] + (1 + (Math.random() * 8 | 0)); while (n === cible); cible = n; info.innerHTML = `<p class="geant">${cible}</p>`; };
  const pret = m => { clearInterval(timer); fin = 0; texte.innerHTML = `<p>${m}</p>`; act.innerHTML = '<button class="fort" data-a="go">Démarrer, 60 secondes</button><button data-a="tour">Voir côté ' + (camp === 'w' ? 'Noirs' : 'Blancs') + '</button>'; };
  act.onclick = ev => {
    const a = ev.target.closest('button')?.dataset.a;
    if (a === 'tour') { camp = autre(camp); e.tourner(camp); pret(texte.textContent); }
    if (a === 'go') { pts = 0; fin = Date.now() + 60000; act.innerHTML = ''; tirer(); timer = setInterval(() => { const r = Math.ceil((fin - Date.now()) / 1000); texte.innerHTML = `<p>${r} s, ${pts} trouvée${pts > 1 ? 's' : ''}</p>`; if (r <= 0) { const rec = pts > S.coord; if (rec) S.coord = pts; activite(2); garder(); info.innerHTML = ''; pret(`Terminé : ${pts} case${pts > 1 ? 's' : ''}.${rec ? ' Nouveau record.' : ` Record : ${S.coord}.`}`); } }, 200); }
  };
  pret('Une case s’affiche : touche-la sur l’échiquier. Les lettres du bord sont masquées pendant l’exercice.'); return () => clearInterval(timer);
}
