// ai.js — the Ash Warden's readable brain. It always telegraphs its next move
// as an intent the player can counter: strike hard, guard, curse, or mend.
// Its choice reacts to the board, so the player can bait and punish it.

export function chooseIntent(state, rng) {
  const w = state.warden;
  const p = state.player;
  const round = state.round;
  const strikeBase = 8 + Math.min(8, round); // grows over time: dawdling loses

  // Desperate Warden mends or guards — burst it down or poison through shield.
  if (w.hp <= 11 && rng() < 0.55) {
    return { kind: 'mend', value: 7, label: '✚ Mends for 7', hint: 'Burst now, or poison outlasts healing.' };
  }
  if (w.hp <= 16 && w.shield === 0 && rng() < 0.45) {
    return { kind: 'guard', value: 9, strike: 4, label: '🛡 Guards +9, strikes 4', hint: 'Poison slips past shield.' };
  }
  // Player hiding behind a big shield? Curse instead of wasting the strike.
  if (p.shield >= 9 && rng() < 0.7) {
    return { kind: 'curse', value: 2, strike: 5, label: '☠ Curses: poison 2, strikes 5', hint: 'Shield will not stop the poison.' };
  }
  // Player is low: finish them with a heavy strike.
  if (p.hp <= 12 && rng() < 0.6) {
    const v = strikeBase + 4;
    return { kind: 'strike', value: v, label: `⚔ Heavy strike ${v}!`, hint: 'Shield up or weaken it — now.' };
  }
  const roll = rng();
  if (roll < 0.58) {
    const v = strikeBase + Math.floor(rng() * 4);
    return { kind: 'strike', value: v, label: `⚔ Strikes for ${v}`, hint: 'A Tide Wall answers this neatly.' };
  }
  if (roll < 0.78) {
    return { kind: 'guard', value: 8, strike: 4, label: '🛡 Guards +8, strikes 4', hint: 'A quiet turn — set up your combo.' };
  }
  return { kind: 'curse', value: 2, strike: 5, label: '☠ Curses: poison 2, strikes 5', hint: 'Race it: kill before poison ticks.' };
}
