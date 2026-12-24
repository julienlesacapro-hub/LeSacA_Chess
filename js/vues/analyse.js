import { Chess, DEPART, sanFr, sanEn, uci, jouer, gain, phase } from '../noyau.js';
import { NIVEAUX } from '../moteur.js';
import { commenter, precision, motifs, QUALITE } from '../tactique.js';
import { Echiquier } from '../echiquier.js';
import { S, garder, activite, programmer } from '../etat.js';
import { analyser, htmlCommentaire, auLivre, nomOuverture, ERREUR_MOTEUR } from '../commun.js';

const RES = { 1: 'Gagnée', 0: 'Perdue', .5: 'Nulle' };
let importee = null;
export function analyses(v) {
  v.innerHTML = `<header class="tete"><h1>Analyser</h1><p>Revoir ses parties montre où se perdent les points. Tes erreurs peuvent rejoindre tes révisions.</p></header>
  <section><h2>Tes parties</h2>${S.parties.length ? `<ul class="liste">${S.parties.map(p => `<li><a href="#analyse-${p.id}"><span>${RES[p.res]} avec les ${p.camp === 'w' ? 'Blancs' : 'Noirs'}<small>${NIVEAUX[p.niv - 1].nom}, ${new Date(p.id).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}, ${Math.ceil(p.coups.length / 2)} coups</small></span><em>${p.bilan ? 'Précision ' + p.bilan.prec + ' %' : 'À analyser'}</em></a></li>`).join('')}</ul>` : '<p>Aucune partie terminée pour l’instant. <a href="#jouer">Joue ta première partie</a>.</p>'}</section>
  <section><h2>Importer une partie</h2><form id="imp"><label for="pgn">Colle un PGN (export Lichess, Chess.com…) ou une suite de coups, en notation anglaise ou française.</label><textarea id="pgn" rows="5" placeholder="1. e4 e5 2. Cf3 Cc6 3. Fb5"></textarea>
  <div class="segments"><label><input type="radio" name="c" value="w" checked><span>Je jouais les Blancs</span></label><label><input type="radio" name="c" value="b"><span>Je jouais les Noirs</span></label></div><button class="fort">Analyser</button><p id="err" class="alerte" role="alert"></p></form></section>`;
  v.querySelector('form').onsubmit = e => {
    e.preventDefault(); const t = v.querySelector('#pgn').value.trim(), camp = new FormData(e.target).get('c'), ch = lirePgn(t);
    if (!ch) { v.querySelector('#err').textContent = 'Je n’arrive pas à lire cette partie. Vérifie la notation des coups.'; return; }
    const c0 = ch.history({ verbose: true }); importee = { id: 'importee', camp, coups: c0.map(uci), fen: c0[0].before }; location.hash = 'analyse-importee';
  };
}
export function lirePgn(t) {
  const essai = x => { const c = new Chess(); try { c.loadPgn(x); return c.history().length ? c : null; } catch { return null; } };
  const corps = t.replace(/^\s*\[.*\]\s*$/gm, '').replace(/\{[^}]*\}/g, ' ');
  return essai(t) || essai(sanEn(corps));
}

export function analyse(v, id) {
  const P = id === 'importee' ? importee : S.parties.find(p => String(p.id) === id); if (!P) { location.hash = 'analyse'; return; }
  let viv = true, i = 0; const depart = P.fen || DEPART, ch = new Chess(depart); P.coups.forEach(u => jouer(ch, u));
  const H = ch.history({ verbose: true }), sc = [], com = [];
  v.innerHTML = `<a class="retour" href="#analyse">Toutes les parties</a><h1 class="petit">Analyse de la partie</h1><div id="prog"><p>Analyse en cours…</p><div class="jauge"><i></i></div></div><div id="res" hidden><div class="chiffres"></div>
    <div class="plateau"><div class="zone"><div></div></div><div class="cote"><div class="info" aria-live="polite"></div><div class="nav"><button data-n="-99" aria-label="Début">«</button><button data-n="-1" aria-label="Coup précédent">‹</button><button data-n="1" aria-label="Coup suivant">›</button><button data-n="99" aria-label="Fin">»</button></div><div class="actions"><button class="fort" data-a="moment">Erreur suivante</button><button data-a="rev"></button></div><ol class="coups"></ol></div></div>
    <h2>Chances de gain au fil de la partie</h2><p class="sous">De ton point de vue, en pourcentage. Touche la courbe pour aller au coup.</p><svg id="courbe" role="img" aria-label="Courbe de tes chances de gain"></svg><div id="conseils"></div></div>`;
  const $ = s => v.querySelector(s); let ech, ro;
  (async () => {
    try {
      for (let k = 0; k <= H.length; k++) {
        const f = k ? H[k - 1].after : depart, c = new Chess(f);
        sc[k] = c.isCheckmate() ? [{ score: { mat: 0 }, perdu: 1, pv: [] }] : c.isGameOver() ? [{ score: { cp: 0 }, pv: [] }] : await analyser(f, { prof: 13, n: 1 });
        if (!viv) return; $('#prog i').style.width = k / H.length * 100 + '%';
      }
    } catch { if (viv) $('#prog').innerHTML = `<p class="alerte">${ERREUR_MOTEUR}</p>`; return; }
    H.forEach((m, k) => { const r = commenter(m.before, uci(m), sc[k], sc[k + 1][0].pv.length ? sc[k + 1] : null); if (depart === DEPART && auLivre(m.before, uci(m)) && r.perte < 8) r.q = 'livre'; com[k] = r; });
    montrer();
  })();
  const G = k => { const s = sc[k][0]; if (s.perdu) return H[k - 1].color === P.camp ? 100 : 0; const t = (k ? new Chess(H[k - 1].after).turn() : depart.split(' ')[1]); return t === P.camp ? gain(s.score) : 100 - gain(s.score); };
  const miens = () => com.map((r, k) => ({ r, k })).filter(x => H[x.k].color === P.camp);
  function montrer() {
    $('#prog').remove(); $('#res').hidden = false; const M = miens(), nb = q => M.filter(x => x.r.q === q).length;
    const prec = M.length ? Math.round(M.reduce((a, x) => a + precision(x.r.perte), 0) / M.length) : 0;
    if (P.id !== 'importee' && !P.bilan) { P.bilan = { prec, gaffes: nb('gaffe'), erreurs: nb('erreur') }; activite(5); garder(); }
    $('.chiffres').innerHTML = [[prec + ' %', 'précision moyenne'], [nb('gaffe'), nb('gaffe') > 1 ? 'gaffes' : 'gaffe'], [nb('erreur'), nb('erreur') > 1 ? 'erreurs' : 'erreur'], [nb('imprecision'), nb('imprecision') > 1 ? 'imprécisions' : 'imprécision']].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');
    ech = new Echiquier($('.zone > div'), { camp: P.camp }); conseils(M); ro = new ResizeObserver(courbe); ro.observe($('#courbe'));
    const e = M.filter(x => ['gaffe', 'erreur'].includes(x.r.q)), b = $('[data-a=rev]'); b.hidden = !e.length; b.textContent = e.length > 1 ? `Ajouter mes ${e.length} erreurs aux révisions` : 'Ajouter cette erreur aux révisions';
    if (!e.length) $('[data-a=moment]').hidden = true;
    aller(e.length ? e[0].k + 1 : 0);
  }
  function conseils(M) {
    const f = M.filter(x => ['gaffe', 'erreur'].includes(x.r.q)), n = {}, th = {};
    f.forEach(x => { const p = phase(new Chess(H[x.k].before)); n[p] = (n[p] || 0) + 1; for (const m of motifs(H[x.k].before, x.r.meilleur)) if (!['echec', 'echange', 'gain'].includes(m.id)) th[m.id] = (th[m.id] || 0) + 1; });
    const pire = Object.entries(n).sort((a, b) => b[1] - a[1])[0], ouv = [...H].reverse().map(m => nomOuverture(m.after)).find(Boolean), l = [];
    if (ouv && depart === DEPART) l.push(`Ouverture reconnue : ${ouv}.`);
    if (pire) l.push({ ouverture: `Tes fautes se concentrent dans l’ouverture (${pire[1]} sur ${f.length}). Revois <a href="#lecon-ouverture">Bien commencer une partie</a>.`, milieu: `Tes fautes se concentrent dans le milieu de partie (${pire[1]} sur ${f.length}). Travaille les <a href="#tactique">problèmes tactiques</a>.`, finale: `Tes fautes se concentrent en finale (${pire[1]} sur ${f.length}). Passe par les <a href="#finales">finales types</a>.` }[pire[0]]);
    const t = Object.keys(th)[0], lien = { fourchette: 'fourchette', clouage: 'clouage', enfilade: 'enfilade', decouverte: 'decouverte', 'mat-couloir': 'mat-couloir', mat: 'mat' }[t]; if (lien) l.push(`Tu as laissé passer un motif à revoir : <a href="#lecon-${lien}">la leçon correspondante</a>.`);
    if (!f.length) l.push('Aucune grosse faute relevée. Essaie un adversaire d’un niveau supérieur.');
    $('#conseils').innerHTML = `<h2>À travailler</h2><ul class="plans">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
  }
  function courbe() {
    const s = $('#courbe'), L = s.clientWidth, A = 160, n = H.length || 1, X = k => 34 + k / n * (L - 44), Y = g => 10 + (100 - g) / 100 * (A - 30); s.setAttribute('viewBox', `0 0 ${L} ${A}`);
    const pts = sc.map((_, k) => `${X(k).toFixed(1)},${Y(G(k)).toFixed(1)}`);
    s.innerHTML = `${[0, 50, 100].map(g => `<line class="gr" x1="34" x2="${L - 10}" y1="${Y(g)}" y2="${Y(g)}"/><text x="28" y="${Y(g) + 4}" text-anchor="end">${g}</text>`).join('')}<polyline points="${pts.join(' ')}"/>${miens().filter(x => ['gaffe', 'erreur'].includes(x.r.q)).map(x => `<circle class="${x.r.q}" cx="${X(x.k + 1)}" cy="${Y(G(x.k + 1))}" r="5"><title>${x.r.san} : ${QUALITE[x.r.q][0]}</title></circle>`).join('')}<line class="cur" x1="${X(i)}" x2="${X(i)}" y1="10" y2="${A - 20}"/><text x="34" y="${A - 4}">début</text><text x="${L - 10}" y="${A - 4}" text-anchor="end">coup ${Math.ceil(H.length / 2)}</text>`;
    s.onclick = e => { const r = s.getBoundingClientRect(); aller(Math.round((e.clientX - r.left - 34) / (L - 44) * n)); };
  }
  function aller(k) {
    i = Math.max(0, Math.min(H.length, k)); const m = H[i - 1], r = com[i - 1], mien = m?.color === P.camp;
    ech.poser(m ? m.after : depart, { dernier: m && uci(m) });
    if (r && !['bon', 'meilleur', 'livre'].includes(r.q)) ech.marquer({ fleches: r.fl.filter(f => f[1] === 'mal') });
    // les commentaires sont rédigés pour « tu » : pour l'adversaire on n'affiche que le verdict
    $('.info').innerHTML = !m ? '<p>Position de départ.</p>' : mien ? htmlCommentaire(r, { qui: 'Toi : ' }) : `<div class="com neutre"><p class="t">Adversaire : <span class="san">${r.san}</span> <b class="q ${QUALITE[r.q][1]}">${QUALITE[r.q][0]}</b></p>${r.meilleurSan ? `<p>Le moteur préférait <span class="san">${r.meilleurSan}</span>.</p><p class="ligne">${r.meilleurLigne}</p>` : ''}<p>Tes chances de gain : ${Math.round(G(i))} %.</p></div>`;
    $('.coups').innerHTML = H.map((x, j) => (x.color === 'w' || !j ? `<li value="${+x.before.split(' ')[5]}">` : '') + `<button data-i="${j + 1}" class="${['imprecision', 'erreur', 'gaffe'].includes(com[j].q) ? com[j].q : ''} ${j + 1 === i ? 'vu' : ''}">${sanFr(x.san)}</button>` + (x.color === 'b' ? '</li>' : '')).join('');
    const o = $('.coups'), b = o.querySelector('.vu'); if (b) o.scrollTop = b.offsetTop - o.offsetTop - 60; courbe();
  }
  v.onclick = e => {
    const b = e.target.closest('button'); if (!b || !ech) return;
    if (b.dataset.n) aller(i + +b.dataset.n); if (b.dataset.i) aller(+b.dataset.i);
    if (b.dataset.a === 'moment') { const l = miens().filter(x => ['gaffe', 'erreur'].includes(x.r.q)).map(x => x.k + 1); aller(l.find(k => k > i) ?? l[0]); }
    if (b.dataset.a === 'rev') { for (const x of miens().filter(x => ['gaffe', 'erreur'].includes(x.r.q))) { const m = H[x.k], k = m.before.split(' ').slice(0, 2).join(' '); S.rev[k] ??= { f: m.before, s: [x.r.meilleur], d: x.k ? uci(H[x.k - 1]) : '', src: 'Erreur dans une de tes parties', b: 0, due: programmer({}, false).due, t: Date.now() }; } garder(); b.textContent = 'Ajouté aux révisions'; b.disabled = true; }
  };
  return () => { viv = false; ro?.disconnect(); };
}
