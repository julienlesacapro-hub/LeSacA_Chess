import { Chess, gain, inverse, jouer, autre } from '../js/noyau.js';
/** Baisse des chances de gain causée par un coup. */
export const perte = async (e, fen, u, prof = 16) => {
  const ch = new Chess(fen), v = await e.analyser(fen, { prof });
  if (!jouer(ch, u)) return { ill: true };
  if (ch.isCheckmate()) return { d: 0, best: u };
  const a = ch.isGameOver() ? { cp: 0 } : inverse((await e.analyser(ch.fen(), { prof }))[0].score);
  return { d: gain(v[0].score) - gain(a), best: v[0].coup, av: v[0].score, a };
};

/** Position jouable : deux rois et le camp qui vient de jouer n'est pas en échec. */
export const licite = fen => {
  const ch = new Chess(fen, { skipValidation: true }), o = autre(ch.turn()), r = c => ch.findPiece({ type: 'k', color: c });
  return r('w').length === 1 && r('b').length === 1 && !ch.isAttacked(r(o)[0], ch.turn());
};
