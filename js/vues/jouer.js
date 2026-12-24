import { Chess, DEPART, autre, sanFr, jouer as jouerCoup, uci, gain, scoreFr, echap, materiel } from '../noyau.js';
import { NIVEAUX, coupNiveau } from '../moteur.js';
import { commenter, expliquer, menaces, motifs } from '../tactique.js';
import { Echiquier, piece } from '../echiquier.js';
import { S, garder, activite } from '../etat.js';
import { analyser, moteur, htmlCommentaire, attendre, auLivre, nomOuverture, ERREUR_MOTEUR } from '../commun.js';
import { FINALES } from '../donnees/finales.js';

export function preparer(v) {
  const r = S.reg; let camp = 'w', mode = 'coach';
  v.innerHTML = `<header class="tete"><h1>Jouer une partie</h1></header>
  ${S.encours ? `<section class="reprise"><p>Tu as une partie en cours contre « ${NIVEAUX[S.encours.niv - 1].nom} », ${Math.ceil(S.encours.coups.length / 2)} coups joués.</p><a class="btn fort" href="#partie">Reprendre</a></section>` : ''}
  <form id="prep"><fieldset><legend>Accompagnement</legend><div class="cartes">
    <label><input type="radio" name="mode" value="coach" checked><span><b>Avec coach</b>Chaque coup est commenté, le tien et celui de l’adversaire. Tu peux revenir en arrière et demander des indices.</span></label>
    <label><input type="radio" name="mode" value="examen"><span><b>En autonomie</b>Aucune aide pendant la partie. L’analyse complète vient à la fin.</span></label></div></fieldset>
  <fieldset><legend>Niveau de l’adversaire</legend><input id="niv" type="range" min="1" max="10" value="${r.niveau}" aria-describedby="nivt"><p id="nivt" class="nivt"></p></fieldset>
  <fieldset><legend>Ta couleur</legend><div class="segments">${[['w', 'Blancs'], ['b', 'Noirs'], ['?', 'Au hasard']].map(([c, t], i) => `<label><input type="radio" name="camp" value="${c}" ${i ? '' : 'checked'}><span>${c === '?' ? '' : piece(c, 'k')}${t}</span></label>`).join('')}</div></fieldset>
  <button class="fort">Commencer la partie</button>${S.encours ? '<p class="note">La partie en cours sera remplacée.</p>' : ''}</form>`;
  const f = v.querySelector('form'), niv = v.querySelector('#niv'), t = v.querySelector('#nivt');
  const m = () => { const n = NIVEAUX[niv.value - 1]; t.innerHTML = `<b>${n.id}. ${n.nom}</b> ${n.note}`; }; niv.oninput = m; m();
  f.onsubmit = e => {
    e.preventDefault(); const d = new FormData(f); camp = d.get('camp'); mode = d.get('mode');
    S.reg.niveau = +niv.value; S.reg.t = Date.now();
    S.encours = { id: Date.now(), niv: +niv.value, camp: camp === '?' ? (Math.random() < .5 ? 'w' : 'b') : camp, mode, coups: [] }; garder(); location.hash = 'partie';
  };
}

/** Écran de partie. `conf` (finales, position libre) remplace la partie enregistrée. */
export function partie(v, conf) {
  const P = conf || S.encours; if (!P) { location.hash = 'jouer'; return; }
  const libre = !conf, but = P.but, coach = P.mode === 'coach', depart = P.fen || DEPART, moi = P.camp, r = S.reg;
  const ch = new Chess(depart), coms = P.coms || []; for (const u of P.coups) jouerCoup(ch, u);
  let vivant = true, tour = 0, vue = null, fini = false, occupe = false, aide = 0, promu = false, attente = null;
  v.innerHTML = `<div class="plateau partie"><div class="zone"><p class="joueur haut"><b>${NIVEAUX[P.niv - 1].nom}</b><span id="penser"></span></p><div class="avecbarre">${coach ? '<div class="barre" hidden><i></i><span></span></div>' : ''}<div class="ech"></div></div>
    <p class="joueur bas"><b>Toi, ${moi === 'w' ? 'Blancs' : 'Noirs'}</b><span id="ouv"></span></p></div>
    <div class="cote">${conf ? `<h1 class="petit">${P.nom}</h1><p class="consigne">${P.d || ''}</p>` : ''}<div class="info" aria-live="polite"></div><div class="actions" id="act"></div>
    <div class="nav"><button data-n="-99" aria-label="Début">«</button><button data-n="-1" aria-label="Coup précédent">‹</button><button data-n="1" aria-label="Coup suivant">›</button><button data-n="99" aria-label="Position actuelle">»</button></div><ol class="coups"></ol>
    ${coach ? `<details class="regl"><summary>Réglages du coach</summary>${[['alerte', 'Me prévenir après une erreur ou une gaffe'], ['menaces', 'Signaler les menaces adverses'], ['barre', 'Afficher la barre d’évaluation']].map(([k, t]) => `<label><input type="checkbox" id="r-${k}" ${r[k] ? 'checked' : ''}>${t}</label>`).join('')}</details>` : ''}</div></div>`;
  const $ = s => v.querySelector(s), info = $('.info'), act = $('#act');
  const ech = new Echiquier($('.ech'), { camp: moi, onCoup: monCoup });
  const dire = x => { info.innerHTML = x; }, penser = x => { $('#penser').textContent = x; };
  const uciListe = () => ch.history({ verbose: true }).map(uci);
  const sauver = () => { if (libre) { P.coups = uciListe(); P.coms = coms; S.encours = P; garder(); } };
  const erreur = () => { dire(`<div class="com mauvais"><p>${ERREUR_MOTEUR}</p></div>`); };

  function liste() {
    const h = ch.history(), d = depart.split(' ')[1] === 'b' ? 1 : 0, base = +depart.split(' ')[5] || 1; let o = '';
    h.forEach((s, i) => {
      const k = i + d, c = coms[i];
      if (k % 2 === 0 || i === 0) o += `<li value="${base + (k >> 1)}">${k % 2 ? '<span>…</span>' : ''}`;
      o += `<button data-i="${i + 1}" class="${c?.q && !['bon', 'meilleur', 'livre'].includes(c.q) ? c.q : ''} ${vue === i + 1 ? 'vu' : ''}">${sanFr(s)}</button>`;
      if (k % 2 || i === h.length - 1) o += '</li>';
    });
    $('.coups').innerHTML = o; const ol = $('.coups'); if (vue == null) ol.scrollTop = 1e6;
    const n = [...ch.history({ verbose: true })].reverse().map(m => nomOuverture(m.after)).find(Boolean); if (n && depart === DEPART) $('#ouv').textContent = n;
  }
  function boutons() {
    if (attente) { act.innerHTML = '<button class="fort" data-a="reprendre">Reprendre mon coup</button><button data-a="continuer">Continuer quand même</button>'; return; }
    if (fini) { act.innerHTML = libre ? '<button class="fort" data-a="analyser">Analyser la partie</button><a class="btn" href="#jouer">Nouvelle partie</a>' : '<button class="fort" data-a="refaire">Recommencer</button><a class="btn" href="#finales">Autres finales</a>'; return; }
    act.innerHTML = (coach ? '<button data-a="indice">Indice</button><button data-a="annuler">Annuler</button>' : '') + (libre ? '<button data-a="abandon">Abandonner</button>' : '<button data-a="refaire">Recommencer</button>') + '<button data-a="tourner">Tourner</button>';
  }
  function poser(marques = {}) { const h = ch.history({ verbose: true }).at(-1); ech.poser(ch.fen(), { dernier: h ? uci(h) : null }); ech.marquer(marques); ech.actif = !fini && !attente && ch.turn() === moi; liste(); boutons(); }
  function barre(s) { const b = $('.barre'); if (!b) return; b.hidden = !r.barre; if (s) { const g = gain(s); b.firstChild.style.height = g + '%'; b.lastChild.textContent = scoreFr(s); b.title = 'Évaluation de ton point de vue'; } }

  /** Prépare l'analyse de la position où le joueur doit jouer. */
  const preAnalyse = () => coach ? analyser(ch.fen(), { prof: 14, n: 1 }).then(a => { if (vivant && a[0]) barre(a[0].score); return a; }) : null;

  async function monCoup(u) {
    if (occupe || fini || attente || vue != null) return;
    const t = ++tour, avant = ch.fen(); aide = 0;
    const m = jouerCoup(ch, u); if (!m) return; if (m.promotion) promu = true;
    occupe = true; poser(); sauver();
    if (coach) {
      dire('<p class="pense">J’examine ton coup…</p>');
      try {
        const av = await analyser(avant, { prof: 14, n: 1 }), ap = ch.isGameOver() ? null : await analyser(ch.fen(), { prof: 14, n: 1 });
        if (!vivant || t !== tour) return;
        const c = commenter(avant, u, av, ap); if (auLivre(avant, u) && depart === DEPART && c.perte < 8) { c.q = 'livre'; }
        coms[ch.history().length - 1] = { q: c.q, perte: c.perte }; barre(c.score); dire(htmlCommentaire(c));
        liste();
        if (r.alerte && ['erreur', 'gaffe'].includes(c.q) && !ch.isGameOver()) { attente = avant; occupe = false; poser({ fleches: c.fl.filter(f => f[1] === 'mal') }); return; }
      } catch { if (vivant) { erreur(); } }
    } else dire('');
    adversaire(t);
  }
  async function adversaire(t) {
    if (finPartie()) return;
    occupe = true; penser('réfléchit…'); ech.actif = false;
    try {
      const f = ch.fen(), mo = await moteur(), [u] = await Promise.all([coupNiveau(mo, f, P.niv), attendre(coach ? 900 : 500)]);
      if (!vivant || t !== tour) return;
      const m = jouerCoup(ch, u); penser(''); occupe = false; vue = null; sauver();
      const garde = coach ? info.innerHTML : '';
      if (finPartie()) return;
      let x = '', mar = {};
      if (coach) {
        const me = r.menaces ? menaces(ch.fen(), moi) : [], ex = expliquer(f, u, 3).filter(q => !me.length || !q.startsWith('Menace')).slice(0, 2);
        mar = { danger: me.flatMap(q => q.cases || []), fleches: me.flatMap(q => (q.fl || []).map(y => [y, 'mal'])) };
        x = `<div class="com adv"><p class="t">L’adversaire joue <span class="san">${sanFr(m.san)}</span></p>${ex.map(q => `<p>${echap(q)}</p>`).join('')}${me.map(q => `<p class="alerte">${echap(q.txt)}</p>`).join('')}</div>`;
      }
      poser(mar); dire(x + garde); preAnalyse()?.catch(() => {});
    } catch { if (vivant) { penser(''); occupe = false; erreur(); boutons(); } }
  }
  function finPartie() {
    if (!ch.isGameOver() && !but) return false;
    let res = null, txt = '';
    if (ch.isCheckmate()) { const g = ch.turn() !== moi; res = g ? 1 : 0; txt = g ? 'Échec et mat, tu as gagné.' : 'Échec et mat, tu as perdu.'; }
    else if (ch.isGameOver()) { res = .5; txt = ch.isStalemate() ? 'Pat : partie nulle.' : ch.isInsufficientMaterial() ? 'Matériel insuffisant : partie nulle.' : ch.isThreefoldRepetition() ? 'Position répétée trois fois : partie nulle.' : 'Cinquante coups sans prise ni coup de pion : partie nulle.'; }
    if (but) {
      const mien = ch.history().length;
      if (res == null && but === 'nulle' && mien >= 40) { res = .5; txt = 'Tu as tenu vingt coups : la nulle est acquise.'; }
      if (res == null && but === 'gain' && promu && ch.turn() === moi && P.pion && materiel(ch, moi) >= 8) { res = 1; txt = 'Le pion est promu et la dame tient bon : objectif atteint.'; }
      if (res == null) return false;
      const ok = but === 'gain' ? res === 1 : res >= .5; txt += ok ? ' Objectif atteint.' : ' L’objectif n’est pas atteint : recommence.';
      if (ok) { S.fin[P.id] = { t: Date.now() }; activite(5); }
      clore(txt, ok); return true;
    }
    clore(txt, res === 1, res); return true;
  }
  function clore(txt, ok, res) {
    fini = true; occupe = false; penser('');
    if (libre) {
      S.parties.unshift({ id: P.id, niv: P.niv, camp: moi, mode: P.mode, coups: uciListe(), res }); S.parties = S.parties.slice(0, 60); S.encours = null; activite(10); garder();
    }
    poser(); info.insertAdjacentHTML('afterbegin', `<div class="com ${ok ? 'bon' : 'moyen'}"><p class="t">${txt}</p></div>`);
  }
  async function indice() {
    if (occupe || fini || ch.turn() !== moi) return; aide++; const f = ch.fen(), t = tour;
    dire('<p class="pense">Je cherche un bon coup…</p>');
    try {
      const a = await analyser(f, { prof: 14, n: 1 }); if (!vivant || t !== tour) return; const b = a[0].coup, m = jouerCoup(new Chess(f), b);
      if (aide === 1) {
        const mo = motifs(f, b).map(x => x.id), me = menaces(f, moi);
        const idee = { mat: 'Il y a un mat en un coup.', 'mat-couloir': 'Il y a un mat en un coup.', 'mat-etouffe': 'Il y a un mat en un coup.', fourchette: 'Cherche une fourchette : une pièce qui attaque deux cibles.', clouage: 'Cherche un clouage.', enfilade: 'Cherche une enfilade.', decouverte: 'Cherche une attaque à la découverte.', 'echec-double': 'Cherche un échec double.', 'piece-piegee': 'Une pièce adverse peut être enfermée.', gain: 'Une prise te rapporte du matériel.', promotion: 'Un pion peut être promu.' }[mo.find(x => x !== 'echec')];
        dire(`<div class="com moyen"><p>${a[0].score.mat > 1 ? `Tu as un mat forcé en ${a[0].score.mat}. ` : ''}${idee || (me.length ? 'Occupe-toi d’abord de ce qui est menacé.' : ch.moveNumber() <= 10 ? 'Pense au développement, au centre et à la sécurité de ton roi.' : 'Pas de tactique immédiate : améliore ta pièce la moins active.')}</p></div>`);
      } else if (aide === 2) { ech.marquer({ cases: [b.slice(0, 2)] }); dire('<div class="com moyen"><p>Joue la pièce surlignée.</p></div>'); }
      else { ech.marquer({ fleches: [[b, 'bien']] }); dire(`<div class="com moyen"><p>Le moteur propose <span class="san">${sanFr(m.san)}</span>. ${expliquer(f, b, 2).map(echap).join(' ')}</p></div>`); }
    } catch { erreur(); }
  }
  function annuler() {
    if (fini || !ch.history().length) return; tour++; occupe = false; attente = null; penser(''); vue = null; aide = 0;
    if (ch.turn() !== moi) ch.undo(); else { ch.undo(); ch.undo(); }
    coms.length = ch.history().length; dire(''); sauver(); poser();
    if (ch.turn() !== moi) adversaire(tour); else preAnalyse()?.catch(() => {});
  }
  function voir(n) {
    const h = ch.history({ verbose: true }); n = Math.max(0, Math.min(h.length, n)); vue = n === h.length ? null : n;
    if (vue == null) return poser(); ech.poser(n ? h[n - 1].after : depart, { dernier: n ? uci(h[n - 1]) : null }); ech.actif = false; liste();
  }
  v.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (b.dataset.n) voir((vue ?? ch.history().length) + +b.dataset.n);
    else if (b.dataset.i) voir(+b.dataset.i);
    else if (a === 'indice') indice(); else if (a === 'annuler') annuler();
    else if (a === 'tourner') ech.tourner(autre(ech.camp));
    else if (a === 'reprendre') { attente = null; annuler(); }
    else if (a === 'continuer') { attente = null; poser(); adversaire(tour); }
    else if (a === 'abandon') { if (b.dataset.sur) { tour++; attente = null; clore('Tu as abandonné la partie.', false, 0); } else { b.dataset.sur = 1; b.textContent = 'Confirmer l’abandon'; } }
    else if (a === 'analyser') location.hash = 'analyse-' + P.id;
    else if (a === 'refaire') { fin(); P.coups = []; P.coms = []; nettoyer = partie(v, P); }
  };
  v.onchange = e => { const k = e.target.id?.slice(2); if (k in r) { r[k] = e.target.checked; r.t = Date.now(); garder(); barre(); } };
  let nettoyer; const fin = () => { vivant = false; nettoyer?.(); };
  poser(); if (coach) barre({ cp: 0 });
  if (ch.isGameOver()) finPartie(); else if (ch.turn() !== moi) adversaire(tour);
  else { if (coach && !ch.history().length) dire(`<p>${conf ? 'À toi de jouer.' : 'À toi de jouer. Occupe le centre, puis développe tes pièces.'}</p>`); moteur().then(preAnalyse).catch(() => vivant && erreur()); }
  return fin;
}

export function finale(v, id) {
  const f = FINALES.find(x => x.id === id); if (!f) { location.hash = 'finales'; return; }
  return partie(v, { id: f.id, nom: f.nom, d: f.d, f: f.f, fen: f.f, but: f.but, camp: f.f.split(' ')[1], niv: 10, mode: 'coach', coups: [], pion: /P/.test(f.f) });
}
