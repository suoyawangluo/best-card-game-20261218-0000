// cards.js — the four suits and the card library. Every card is an original
// sigil: a suit (colour + glyph, never text alone), an ember cost, and one
// readable rule. Suits combine: same-suit pairs resonate, three suits prism.

export const SUITS = {
  ember: { name: 'Ember', glyph: '🔥', colour: '#e85d1f' },
  tide: { name: 'Tide', glyph: '🌊', colour: '#1478b8' },
  thorn: { name: 'Thorn', glyph: '🌿', colour: '#3d8b2a' },
  star: { name: 'Star', glyph: '⭐', colour: '#6d3bd1' },
};

// kind drives state.js: damage | shield | heal | draw | energy | poison | weaken | mixed
export const CARD_LIBRARY = [
  { id: 'cinder-jab', name: 'Cinder Jab', suit: 'ember', cost: 1, kind: 'damage', value: 6, rules: 'Deal <b>6</b> damage.' },
  { id: 'flame-lance', name: 'Flame Lance', suit: 'ember', cost: 2, kind: 'damage', value: 11, rules: 'Deal <b>11</b> damage.' },
  { id: 'ember-nova', name: 'Ember Nova', suit: 'ember', cost: 3, kind: 'damage', value: 17, rules: 'Deal <b>17</b> damage.' },
  { id: 'spark-fox', name: 'Spark Fox', suit: 'ember', cost: 0, kind: 'damage', value: 3, rules: 'Deal <b>3</b> damage. Free!' },
  { id: 'tide-wall', name: 'Tide Wall', suit: 'tide', cost: 1, kind: 'shield', value: 8, rules: 'Gain <b>8</b> shield.' },
  { id: 'deep-current', name: 'Deep Current', suit: 'tide', cost: 1, kind: 'draw', value: 2, rules: 'Draw <b>2</b> cards.' },
  { id: 'moonwell', name: 'Moonwell', suit: 'tide', cost: 2, kind: 'heal', value: 7, rules: 'Heal <b>7</b> life.' },
  { id: 'riptide', name: 'Riptide', suit: 'tide', cost: 2, kind: 'mixed', value: 7, rules: 'Deal <b>7</b>, gain <b>5</b> shield.' },
  { id: 'briar-hex', name: 'Briar Hex', suit: 'thorn', cost: 1, kind: 'poison', value: 3, rules: 'Poison <b>3</b>: hurts each round.' },
  { id: 'thorn-whip', name: 'Thorn Whip', suit: 'thorn', cost: 1, kind: 'damage', value: 5, rules: 'Deal <b>5</b>, poison <b>1</b>.' },
  { id: 'pollen-veil', name: 'Pollen Veil', suit: 'thorn', cost: 1, kind: 'weaken', value: 4, rules: 'Warden strikes <b>−4</b> next.' },
  { id: 'elder-root', name: 'Elder Root', suit: 'thorn', cost: 2, kind: 'mixed', value: 9, rules: 'Gain <b>9</b> shield, heal <b>3</b>.' },
  { id: 'star-spark', name: 'Star Spark', suit: 'star', cost: 0, kind: 'energy', value: 1, rules: 'Gain <b>1</b> ember. Free!' },
  { id: 'comet-dart', name: 'Comet Dart', suit: 'star', cost: 1, kind: 'damage', value: 5, rules: 'Deal <b>5</b>, draw <b>1</b>.' },
  { id: 'nova-crown', name: 'Nova Crown', suit: 'star', cost: 2, kind: 'mixed', value: 9, rules: 'Deal <b>9</b>, gain <b>1</b> ember.' },
  { id: 'wish-lantern', name: 'Wish Lantern', suit: 'star', cost: 2, kind: 'mixed', value: 4, rules: 'Heal <b>4</b>, draw <b>2</b>.' },
];

const DECK_RECIPE = [
  ['cinder-jab', 3], ['flame-lance', 2], ['ember-nova', 1], ['spark-fox', 2],
  ['tide-wall', 3], ['deep-current', 2], ['moonwell', 1], ['riptide', 1],
  ['briar-hex', 2], ['thorn-whip', 2], ['pollen-veil', 1], ['elder-root', 1],
  ['star-spark', 2], ['comet-dart', 2], ['nova-crown', 1], ['wish-lantern', 1],
];

let uid = 0;
export function buildDeck(rng) {
  const byId = Object.fromEntries(CARD_LIBRARY.map((c) => [c.id, c]));
  const deck = [];
  for (const [id, n] of DECK_RECIPE) {
    for (let i = 0; i < n; i++) deck.push({ ...byId[id], uid: ++uid });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function cardById(id) {
  const base = CARD_LIBRARY.find((c) => c.id === id);
  return { ...base, uid: ++uid };
}
