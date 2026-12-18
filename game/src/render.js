// render.js — draws the whole table from state: both fighters, the Warden's
// hand and intent, played sigils, piles, energy orbs, and your fanned hand.
import { SUITS } from './cards.js';
import { canPlay } from './state.js';

const $ = (id) => document.getElementById(id);

export function cardElement(card, opts = {}) {
  const suit = SUITS[card.suit];
  const el = document.createElement(opts.button ? 'button' : 'div');
  el.className = `card suit-${card.suit}${opts.extraClass || ''}`;
  el.innerHTML = `
    <span class="cost" title="Ember cost">${card.cost}</span>
    ${opts.keyLabel ? `<span class="key">${opts.keyLabel}</span>` : ''}
    <span class="glyph">${suit.glyph}</span>
    <span class="card-name">${card.name}</span>
    <span class="suit-line">${suit.name}</span>
    <span class="rules">${card.rules}</span>`;
  return el;
}

function statusText(fighter, extra = '') {
  const bits = [];
  if (fighter.poison > 0) bits.push(`☠ poison ${fighter.poison}/round`);
  if (extra) bits.push(extra);
  return bits.join(' · ');
}

export function render(state, onPlay) {
  $('round-label').textContent = `Round ${state.round}`;
  $('score-label').textContent = `Score ${state.score}`;
  const w = state.warden; const p = state.player;

  $('warden-hp-fill').style.width = `${(w.hp / w.maxHp) * 100}%`;
  $('warden-hp-text').textContent = `❤ ${w.hp} / ${w.maxHp}`;
  $('warden-shield').textContent = `🛡 Shield ${w.shield}`;
  $('warden-status').textContent = statusText(w, w.weaken ? `weakened −${w.weaken}` : '');
  $('player-hp-fill').style.width = `${(p.hp / p.maxHp) * 100}%`;
  $('player-hp-text').textContent = `❤ ${p.hp} / ${p.maxHp}`;
  $('player-shield').textContent = `🛡 Shield ${p.shield}`;
  $('player-status').textContent = statusText(p);

  $('intent').innerHTML = state.intent
    ? `Next: ${state.intent.label}<small>${state.intent.hint}</small>` : '';

  const backHand = $('warden-hand');
  backHand.innerHTML = '';
  for (let i = 0; i < w.handSize; i++) {
    const back = document.createElement('div');
    back.className = 'card-back';
    const mid = (w.handSize - 1) / 2;
    back.style.transform = `rotate(${(i - mid) * 7}deg) translateY(${Math.abs(i - mid) * 5}px)`;
    backHand.appendChild(back);
  }

  $('deck-count').textContent = `Deck ${state.deck.length}`;
  $('discard-count').textContent = `Discard ${state.discard.length}`;

  const sigilRow = $('sigil-row');
  sigilRow.innerHTML = '';
  for (const card of state.sigils) {
    const s = document.createElement('div');
    s.className = `sigil suit-${card.suit}`;
    s.innerHTML = `<span class="glyph">${SUITS[card.suit].glyph}</span>${card.name}`;
    sigilRow.appendChild(s);
  }
  const suits = state.suitsThisTurn;
  const distinct = new Set(suits).size;
  $('combo-meter').innerHTML = suits.length === 0
    ? 'Play two cards of one suit for <b>Resonance</b> · three suits for <b>Prism</b>'
    : `Sigils this turn: ${suits.map((s) => SUITS[s].glyph).join(' ')}` +
      (distinct === 2 ? ' — one new suit makes <b>Prism</b>!' : '') +
      (suits.length === 1 ? ' — match this suit for <b>Resonance</b>!' : '');
  $('log-line').textContent = state.log || 'Your move — read the Warden’s intent, then answer it.';

  const energy = $('energy');
  energy.innerHTML = '<span class="energy-label">Ember</span>';
  const orbs = Math.max(state.maxEnergy, state.energy);
  for (let i = 0; i < orbs; i++) {
    const orb = document.createElement('span');
    orb.className = `orb${i < state.energy ? '' : ' spent'}`;
    orb.textContent = '🔥';
    energy.appendChild(orb);
  }
  $('end-turn').disabled = state.phase !== 'play';

  const hand = $('hand');
  hand.innerHTML = '';
  state.hand.forEach((card, i) => {
    const el = cardElement(card, { button: true, keyLabel: String(i + 1) });
    const mid = (state.hand.length - 1) / 2;
    el.style.transform = `rotate(${(i - mid) * 4.5}deg) translateY(${Math.abs(i - mid) * 9}px)`;
    el.style.animationDelay = `${i * 0.07}s`;
    if (!canPlay(state, card)) el.classList.add('unaffordable');
    el.setAttribute('aria-label', `${card.name}, cost ${card.cost}. ${card.rules.replace(/<[^>]+>/g, '')}`);
    el.addEventListener('click', () => onPlay(i));
    hand.appendChild(el);
  });
}

export function floatText(text, who, colour) {
  const box = $('floaters');
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.color = colour;
  el.style.left = who === 'warden' ? '30%' : '30%';
  el.style.top = who === 'warden' ? '16%' : '62%';
  box.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function shakeFighter(who) {
  const el = $(who === 'warden' ? 'warden-card' : 'player-card');
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}
