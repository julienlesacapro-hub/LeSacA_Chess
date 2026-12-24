// Progression de l'élève : stockée sur l'appareil, et synchronisée quand l'application tourne dans claude.ai.
const CLE = 'lesaca-echecs';
const vide = () => ({ v: 1, lecons: {}, pb: {}, rev: {}, ouv: {}, fin: {}, jours: {}, parties: [], coord: 0, niv: { v: 1.5, t: 0 }, reg: { barre: true, alerte: true, menaces: true, niveau: 1, t: 0 }, encours: null });
export let S = vide();
try { const x = JSON.parse(localStorage.getItem(CLE)); if (x?.v === 1) S = { ...vide(), ...x, reg: { ...vide().reg, ...x.reg } }; } catch { /* stockage indisponible */ }

const ecouteurs = new Set(); export const surMaj = f => (ecouteurs.add(f), () => ecouteurs.delete(f));
let distant = null, minuteur;
export function garder() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); } catch { /* idem */ }
  if (distant) { clearTimeout(minuteur); minuteur = setTimeout(envoyer, 2500); }
}
const jourDe = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const jour = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return jourDe(d); };
export function activite(n = 1) { S.jours[jour()] = (S.jours[jour()] || 0) + n; garder(); }

/** Fusionne deux progressions : pour chaque élément, la version la plus récente (champ t) l'emporte. */
export function fusionner(a, b) {
  const r = { ...vide(), ...a }, rec = (x, y) => (!x ? y : !y ? x : (y.t || 0) > (x.t || 0) ? y : x);
  for (const k of ['lecons', 'pb', 'rev', 'ouv', 'fin']) { r[k] = { ...a[k] }; for (const [i, v] of Object.entries(b[k] || {})) r[k][i] = rec(r[k][i], v); }
  r.jours = { ...a.jours }; for (const [j, n] of Object.entries(b.jours || {})) r.jours[j] = Math.max(r.jours[j] || 0, n);
  const ids = new Map(); for (const p of [...(a.parties || []), ...(b.parties || [])]) ids.set(p.id, p.bilan || !ids.has(p.id) ? p : ids.get(p.id));
  r.parties = [...ids.values()].sort((x, y) => y.id - x.id).slice(0, 60);
  r.coord = Math.max(a.coord || 0, b.coord || 0);
  r.niv = rec(a.niv, b.niv); r.reg = { ...vide().reg, ...rec(a.reg, b.reg) };
  return r;
}
export function importer(txt) { const x = JSON.parse(txt); if (x?.v !== 1 || typeof x.lecons !== 'object') throw new Error('format'); S = fusionner(S, x); garder(); prevenir(); }
export function effacer() { remplace = true; S = vide(); garder(); prevenir(); }
const prevenir = () => ecouteurs.forEach(f => f());

/* Répétition espacée : cinq boîtes, intervalles croissants (choix de conception). */
const DELAIS = [0, 1, 3, 7, 16, 35];
export function programmer(o, reussi) {
  o.b = reussi ? Math.min(5, (o.b || 0) + 1) : 0; o.due = jour(DELAIS[o.b]); o.t = Date.now(); return o;
}
export const dues = () => Object.entries(S.rev).filter(([, r]) => !r.fini && r.due <= jour());

/* Synchronisation entre appareils (claude.ai uniquement). */
export let synchro = 'locale';
let remplace = false; // vrai après « Tout effacer » : on écrase au lieu de fusionner
/** Intègre la version distante ; renvoie vrai si elle apporte quelque chose. */
function integrer(snap) {
  if (!snap.exists) return false;
  let x; try { x = JSON.parse(snap.data().json); } catch { return false; }
  const av = JSON.stringify(S); S = { ...fusionner(S, x), encours: S.encours };
  if (JSON.stringify(S) === av) return false;
  try { localStorage.setItem(CLE, JSON.stringify(S)); } catch { /* stockage indisponible */ }
  return true;
}
async function envoyer() {
  try {
    if (!remplace) { const s = await distant.get(); if (!s.metadata?.fromCache) integrer(s); }
    remplace = false; const { encours, ...x } = S;
    await distant.set({ json: JSON.stringify(x) }); synchro = 'compte';
  } catch { synchro = 'locale'; }
}
export async function connecter() {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const doc = db.doc(`data/users/${await user.id()}/progression`);
    const s = await doc.get(); if (s.metadata?.fromCache) return;
    integrer(s);
    distant = doc; synchro = 'compte'; envoyer(); prevenir();
  } catch { /* reste en local */ }
}
