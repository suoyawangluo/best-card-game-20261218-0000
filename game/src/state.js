// state.js — pure duel rules: turns, energy, Resonance and Prism combos,
// poison, shield, and the Warden acting on its telegraphed intent.
// No DOM here; render.js draws whatever this state says.
import { buildDeck } from './cards.js';
import { chooseIntent } from './ai.js';

export function seededRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createGame(seed = Date.now() % 2147483647) {
  const rng = seededRng(seed);
  const state = {
    rng, phase: 'title', round: 1, score: 0, cardsPlayed: 0, bestCombo: 0,
    player: { hp: 30, maxHp: 30, shield: 0, poison: 0 },
    warden: { hp: 55, maxHp: 55, shield: 0, poison: 0, weaken: 0, handSize: 5 },
    energy: 3, maxEnergy: 3,
    deck: buildDeck(rng), hand: [], discard: [], sigils: [],
    suitsThisTurn: [], intent: null, log: '',
  };
  drawCards(state, 5);
  state.intent = chooseIntent(state, rng);
  return state;
}

export function drawCards(state, n) {
  for (let i = 0; i < n; i++) {
    if (state.deck.length === 0) {
      state.deck = state.discard.splice(0);
      for (let k = state.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        [state.deck[k], state.deck[j]] = [state.deck[j], state.deck[k]];
      }
    }
    if (state.deck.length && state.hand.length < 8) state.hand.push(state.deck.pop());
  }
}

function dealDamage(state, who, amount, events) {
  const target = state[who];
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  const through = amount - absorbed;
  target.hp = Math.max(0, target.hp - through);
  if (who === 'warden') state.score += through * 10;
  events.push({ type: 'damage', who, amount: through, absorbed });
  return through;
}

export function canPlay(state, card) {
  return state.phase === 'play' && card.cost <= state.energy;
}

// Plays hand[index]; returns event list for render/audio. Combo rules:
// 2nd card of a suit this turn = Resonance (+3 damage or shield, by suit),
// 3rd of a suit = Grand Resonance (+6 and draw), 3 different suits = Prism
// (+1 ember, heal 2). Combos reward planning the whole hand, not one card.
export function playCard(state, index) {
  const card = state.hand[index];
  if (!card || !canPlay(state, card)) return [];
  const events = [];
  state.energy -= card.cost;
  state.hand.splice(index, 1);
  state.sigils.push(card);
  state.cardsPlayed++;
  const p = state.player; const w = state.warden;

  switch (card.id) {
    case 'spark-fox': case 'cinder-jab': case 'flame-lance': case 'ember-nova':
      dealDamage(state, 'warden', card.value, events); break;
    case 'tide-wall': p.shield += card.value; events.push({ type: 'shield', who: 'player', amount: card.value }); break;
    case 'deep-current': drawCards(state, card.value); events.push({ type: 'draw', amount: card.value }); break;
    case 'moonwell': p.hp = Math.min(p.maxHp, p.hp + card.value); events.push({ type: 'heal', who: 'player', amount: card.value }); break;
    case 'riptide': dealDamage(state, 'warden', 7, events); p.shield += 5; events.push({ type: 'shield', who: 'player', amount: 5 }); break;
    case 'briar-hex': w.poison += card.value; events.push({ type: 'poison', who: 'warden', amount: card.value }); break;
    case 'thorn-whip': dealDamage(state, 'warden', 5, events); w.poison += 1; events.push({ type: 'poison', who: 'warden', amount: 1 }); break;
    case 'pollen-veil': w.weaken += card.value; events.push({ type: 'weaken', amount: card.value }); break;
    case 'elder-root': p.shield += 9; p.hp = Math.min(p.maxHp, p.hp + 3); events.push({ type: 'shield', who: 'player', amount: 9 }); break;
    case 'star-spark': state.energy += 1; events.push({ type: 'energy', amount: 1 }); break;
    case 'comet-dart': dealDamage(state, 'warden', 5, events); drawCards(state, 1); break;
    case 'nova-crown': dealDamage(state, 'warden', 9, events); state.energy += 1; events.push({ type: 'energy', amount: 1 }); break;
    case 'wish-lantern': p.hp = Math.min(p.maxHp, p.hp + 4); drawCards(state, 2); events.push({ type: 'heal', who: 'player', amount: 4 }); break;
    default: break;
  }

  const sameSuit = state.suitsThisTurn.filter((s) => s === card.suit).length;
  state.suitsThisTurn.push(card.suit);
  const distinct = new Set(state.suitsThisTurn).size;
  if (sameSuit === 1) {
    state.bestCombo = Math.max(state.bestCombo, 2);
    if (card.suit === 'tide' || card.suit === 'thorn') { p.shield += 3; events.push({ type: 'combo', text: 'RESONANCE +3 🛡' }); }
    else { dealDamage(state, 'warden', 3, events); events.push({ type: 'combo', text: 'RESONANCE +3 ⚔' }); }
    state.score += 25;
  } else if (sameSuit === 2) {
    state.bestCombo = Math.max(state.bestCombo, 3);
    dealDamage(state, 'warden', 6, events); drawCards(state, 1);
    events.push({ type: 'combo', text: 'GRAND RESONANCE +6 ⚔ draw 1' });
    state.score += 60;
  }
  if (distinct === 3 && state.suitsThisTurn.length === 3) {
    state.energy += 1; p.hp = Math.min(p.maxHp, p.hp + 2);
    events.push({ type: 'combo', text: 'PRISM! +1 ember, heal 2' });
    state.score += 50;
  }

  state.log = describePlay(card, events);
  if (w.hp <= 0) finish(state, true);
  return events;
}

function describePlay(card, events) {
  const combo = events.find((e) => e.type === 'combo');
  return combo ? `${card.name} — ${combo.text}!` : `You play ${card.name}.`;
}

function finish(state, won) {
  state.phase = won ? 'won' : 'lost';
  if (won) state.score += state.player.hp * 15 + Math.max(0, 12 - state.round) * 40;
}

// Ends the player turn: poison ticks, the Warden acts on its intent exactly
// as telegraphed, then a fresh intent is rolled for the next round.
export function endTurn(state) {
  if (state.phase !== 'play') return [];
  const events = [];
  const p = state.player; const w = state.warden;

  if (w.poison > 0) {
    w.hp = Math.max(0, w.hp - w.poison);
    state.score += w.poison * 10;
    events.push({ type: 'damage', who: 'warden', amount: w.poison, absorbed: 0, poison: true });
    if (w.hp <= 0) { finish(state, true); state.log = 'The poison finishes the Warden!'; return events; }
  }

  const intent = state.intent;
  const strike = Math.max(0, (intent.kind === 'strike' ? intent.value : intent.strike || 0) - w.weaken);
  if (intent.kind === 'guard') { w.shield += intent.value; events.push({ type: 'shield', who: 'warden', amount: intent.value }); }
  if (intent.kind === 'mend') { w.hp = Math.min(w.maxHp, w.hp + intent.value); events.push({ type: 'heal', who: 'warden', amount: intent.value }); }
  if (intent.kind === 'curse') { p.poison += intent.value; events.push({ type: 'poison', who: 'player', amount: intent.value }); }
  if (strike > 0) dealDamage(state, 'player', strike, events);
  w.weaken = 0;
  state.log = `The Warden: ${intent.label.replace(/^[^ ]+ /, '')}.`;

  if (p.poison > 0) {
    p.hp = Math.max(0, p.hp - p.poison);
    events.push({ type: 'damage', who: 'player', amount: p.poison, absorbed: 0, poison: true });
  }
  if (p.hp <= 0) { finish(state, false); return events; }

  state.discard.push(...state.sigils.splice(0));
  state.suitsThisTurn = [];
  state.round++;
  state.energy = state.maxEnergy;
  p.shield = Math.floor(p.shield / 2); // shield fades: turtle forever and lose
  drawCards(state, 2); // hand persists; draw 2 a round so saving a combo card matters
  w.handSize = 4 + Math.floor(state.rng() * 3);
  state.intent = chooseIntent(state, state.rng);
  return events;
}
