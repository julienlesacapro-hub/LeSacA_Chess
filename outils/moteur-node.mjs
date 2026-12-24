// Lance Stockfish dans Node (tests, génération des problèmes).
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Moteur } from '../js/moteur.js';
export async function moteurNode() {
  const p = spawn(process.execPath, [fileURLToPath(new URL('../vendor/stockfish/stockfish-19-lite-single.js', import.meta.url))]);
  const m = new Moteur(l => p.stdin.write(l + '\n'));
  let reste = '';
  p.stdout.on('data', d => { const l = (reste + d).split('\n'); reste = l.pop(); l.forEach(x => m.ligne(x)); });
  await m.demarrer();
  m.fermer = () => p.kill();
  return m;
}
