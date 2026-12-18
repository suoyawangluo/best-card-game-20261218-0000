// main.js — wires the duel together: input (mouse + keyboard), overlays for
// title / victory / defeat, event effects, and deterministic ?shot= scenes
// used to take the entry screenshots of the real game.
import { createGame, playCard, endTurn } from './state.js';
import { cardById } from './cards.js';
import { render, cardElement, floatText, shakeFighter } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) document.body.classList.add('shot');

let state = createGame(shot ? 20261218 : undefined);
const overlay = document.getElementById('overlay');
const overlayBox = document.getElementById('overlay-box');

function applyEvents(events) {
  for (const e of events) {
    if (e.type === 'damage' && e.amount > 0) {
      floatText(e.poison ? `☠ −${e.amount}` : `−${e.amount}`, e.who, e.who === 'warden' ? '#ffb347' : '#ff6b6b');
      shakeFighter(e.who);
      if (e.who === 'warden') sfx.hit(); else sfx.hurt();
    }
    if (e.type === 'shield') { floatText(`🛡 +${e.amount}`, e.who, '#a8d8ff'); sfx.shield(); }
    if (e.type === 'heal') { floatText(`✚ +${e.amount}`, e.who, '#9be15d'); sfx.heal(); }
    if (e.type === 'poison') floatText(`☠ poison ${e.amount}`, e.who, '#9be15d');
    if (e.type === 'combo') { floatText(e.text, 'warden', '#ffd23c'); sfx.combo(); }
  }
}

function refresh() {
  render(state, onPlayCard);
  if (state.phase === 'won') showEnd(true);
  else if (state.phase === 'lost') showEnd(false);
}

function onPlayCard(index) {
  if (state.phase !== 'play') return;
  const events = playCard(state, index);
  if (events.length) { sfx.play(); applyEvents(events); }
  refresh();
}

function onEndTurn() {
  if (state.phase !== 'play') return;
  const events = endTurn(state);
  applyEvents(events);
  refresh();
}

function startDuel() {
  state = createGame(shot ? 20261218 : undefined);
  state.phase = 'play';
  state.log = 'The Warden shows its intent. Answer it — or race it.';
  overlay.hidden = true;
  refresh();
}

function showTitle() {
  state.phase = 'title';
  overlayBox.innerHTML = `
    <h1>✦ EMBER SIGILS ✦</h1>
    <p class="sub">A duelling card game against the Ash Warden — it always shows its next move. Counter it, combo your suits, and burn it down first.</p>
    <div class="sample-fan" id="sample-fan"></div>
    <div class="how">
      <div><b>🔥 Spend ember</b>3 ember a turn. Play cards by click or keys 1–5, then End Turn.</div>
      <div><b>✦ Combo suits</b>Two of a suit = Resonance bonus. Three different suits = Prism.</div>
      <div><b>⚔ Read the intent</b>The Warden telegraphs strike, guard, curse or mend. Answer it.</div>
    </div>
    <button class="big-btn" id="start-btn" type="button">⚔ Start the Duel</button>`;
  const fan = document.getElementById('sample-fan');
  ['flame-lance', 'tide-wall', 'briar-hex', 'nova-crown'].forEach((id, i) => {
    const el = cardElement(cardById(id));
    el.style.transform = `rotate(${(i - 1.5) * 6}deg) translateY(${Math.abs(i - 1.5) * 7}px)`;
    fan.appendChild(el);
  });
  overlay.hidden = false;
  document.getElementById('start-btn').addEventListener('click', startDuel);
  refresh();
}

function showEnd(won) {
  if (!overlay.hidden && overlayBox.dataset.end === String(won)) return;
  overlayBox.dataset.end = String(won);
  if (won) sfx.win(); else sfx.lose();
  overlayBox.innerHTML = won ? `
    <h2>🏆 VICTORY!</h2>
    <p class="sub">The Ash Warden crumbles into embers. Your sigils still glow.</p>
    <p class="stats">Final score <b>${state.score}</b> · Won in round <b>${state.round}</b><br>
    Life left <b>${state.player.hp} ❤</b> · Cards played <b>${state.cardsPlayed}</b> · Best combo <b>×${Math.max(1, state.bestCombo)}</b></p>
    <button class="big-btn" id="again-btn" type="button">↻ Duel Again</button>`
  : `
    <h2>💀 DEFEAT</h2>
    <p class="sub">The Warden's ash settles over the table… this time.</p>
    <p class="stats">Score <b>${state.score}</b> · Fell in round <b>${state.round}</b><br>
    Warden left at <b>${state.warden.hp} ❤</b> · Cards played <b>${state.cardsPlayed}</b><br>
    Tip: shield the heavy strikes, poison through its guard.</p>
    <button class="big-btn" id="again-btn" type="button">↻ Try Again</button>`;
  overlay.hidden = false;
  document.getElementById('again-btn').addEventListener('click', () => {
    delete overlayBox.dataset.end;
    startDuel();
  });
}

// Deterministic screenshot scenes of the real game (same code paths as play).
function setupShot(name) {
  state.phase = 'play';
  if (name === 'title') { showTitle(); return; }
  if (name === 'table') {
    state.round = 3; state.score = 420;
    state.warden.hp = 19; state.warden.shield = 4; state.warden.poison = 2; state.warden.handSize = 5;
    state.player.hp = 24; state.player.shield = 6;
    state.energy = 2;
    state.hand = ['cinder-jab', 'tide-wall', 'briar-hex', 'comet-dart', 'ember-nova'].map(cardById);
    state.sigils = [cardById('spark-fox'), cardById('star-spark')];
    state.suitsThisTurn = ['ember', 'star'];
    state.deck = state.deck.slice(0, 14);
    state.discard = ['cinder-jab', 'tide-wall', 'thorn-whip', 'comet-dart', 'spark-fox', 'deep-current', 'briar-hex'].map(cardById);
    state.intent = { kind: 'strike', value: 10, label: '⚔ Strikes for 10', hint: 'A Tide Wall answers this neatly.' };
    state.log = 'Spark Fox + Star Spark — one more suit makes Prism!';
    overlay.hidden = true;
    refresh();
    return;
  }
  if (name === 'win') {
    state.round = 6; state.score = 1240; state.cardsPlayed = 17; state.bestCombo = 3;
    state.player.hp = 14; state.warden.hp = 0;
    state.hand = ['tide-wall', 'comet-dart'].map(cardById);
    state.sigils = [cardById('flame-lance'), cardById('cinder-jab')];
    state.suitsThisTurn = ['ember', 'ember'];
    state.phase = 'won';
    refresh();
    return;
  }
  if (name === 'lose') {
    state.round = 8; state.score = 610; state.cardsPlayed = 21; state.bestCombo = 2;
    state.player.hp = 0; state.player.poison = 3; state.warden.hp = 9; state.warden.shield = 5;
    state.hand = ['moonwell', 'spark-fox'].map(cardById);
    state.intent = { kind: 'strike', value: 13, label: '⚔ Heavy strike 13!', hint: 'Shield up or weaken it — now.' };
    state.phase = 'lost';
    refresh();
  }
}

document.getElementById('end-turn').addEventListener('click', onEndTurn);
document.getElementById('mute-btn').addEventListener('click', (e) => {
  setMuted(!isMuted());
  e.currentTarget.textContent = isMuted() ? '♪ Muted' : '♪ Sound';
});
document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '8') onPlayCard(Number(e.key) - 1);
  else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
    if (state.phase === 'play') onEndTurn();
    else if (!overlay.hidden) document.querySelector('.big-btn')?.click();
  } else if (e.key === 'r' || e.key === 'R') { delete overlayBox.dataset.end; startDuel(); }
  else if (e.key === 'm' || e.key === 'M') document.getElementById('mute-btn').click();
});

if (shot) setupShot(shot);
else showTitle();
