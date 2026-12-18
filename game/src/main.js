'use strict';
/* Emberfall Duels — main: input (mouse + keyboard), procedural sound, game loop. */
let audioCtx = null;
function sfx(kind) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const notes = {
      deal: [392, 523, 659], play: [523, 784], hit: [196, 147], deny: [160, 120],
      relic: [784, 988, 1175], turn: [440, 554], win: [523, 659, 784, 1047],
      loss: [392, 330, 262, 196], select: [659]
    }[kind] || [440];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === 'hit' || kind === 'deny' ? 'sawtooth' : 'triangle';
      osc.frequency.value = freq;
      const t0 = audioCtx.currentTime + i * 0.09;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t0); osc.stop(t0 + 0.3);
    });
  } catch (e) { /* sound is optional; never break the duel */ }
}
function handleAction(hit) {
  if (!hit) return;
  if (hit.action === 'start') { startDuel(Math.min(S.rival, S.unlocked - 1)); return; }
  if (hit.action === 'rival') {
    if (hit.index < S.unlocked) { S.rival = hit.index; startDuel(hit.index); }
    else log(RIVALS[hit.index].name + ' is locked — beat the rival before');
    return;
  }
  if (hit.action === 'next') {
    if (S.screen === 'win' && S.rival < 4) startDuel(S.rival + 1);
    else if (S.screen === 'win') { S.screen = 'title'; }
    else startDuel(S.rival);
    return;
  }
  if (S.screen !== 'duel') return;
  if (hit.action === 'hand') {
    if (S.selHand === hit.index) { playCard(hit.index, 'hero'); }
    else { S.selHand = hit.index; S.selBoard = -1; sfx('select'); log('Selected ' + S.hand[hit.index].name + ' — click again or press Enter to play'); }
  } else if (hit.action === 'myCreature') {
    S.selBoard = S.selBoard === hit.index ? -1 : hit.index;
    S.selHand = -1; sfx('select');
    if (S.selBoard >= 0) log(S.board[hit.index].name + ' ready — click a foe or the rival portrait');
  } else if (hit.action === 'foeCreature') {
    if (S.selBoard >= 0 && S.board[S.selBoard]) attackWith(S.board[S.selBoard], S.foeBoard[hit.index]);
    else if (S.selHand >= 0) playCard(S.selHand, 'hero');
    else log(S.foeBoard[hit.index].name + ' ' + S.foeBoard[hit.index].atk + '/' + S.foeBoard[hit.index].hp + ' — ' + S.foeBoard[hit.index].text);
  } else if (hit.action === 'foeHero') {
    if (S.selBoard >= 0 && S.board[S.selBoard]) attackWith(S.board[S.selBoard], null);
    else if (S.selHand >= 0) playCard(S.selHand, 'hero');
  } else if (hit.action === 'endTurn') endTurn();
  else if (hit.action === 'relic') useRelic(hit.index);
}
function canvasPoint(ev) {
  const rect = cv.getBoundingClientRect();
  return { x: (ev.clientX - rect.left) * (1280 / rect.width), y: (ev.clientY - rect.top) * (720 / rect.height) };
}
cv.addEventListener('click', ev => {
  const p = canvasPoint(ev);
  for (let i = HIT.length - 1; i >= 0; i--) {
    const h = HIT[i];
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) { handleAction(h); break; }
  }
});
window.addEventListener('keydown', ev => {
  const k = ev.key;
  if (k === 'Escape') { S.screen = 'title'; S.selHand = -1; S.selBoard = -1; return; }
  if (S.screen === 'title') {
    if (k === 'Enter' || k === ' ') { ev.preventDefault(); startDuel(Math.min(S.rival, S.unlocked - 1)); }
    if (k >= '1' && k <= '5' && Number(k) <= S.unlocked) startDuel(Number(k) - 1);
    return;
  }
  if (S.screen === 'win' || S.screen === 'loss') {
    if (k === 'Enter' || k === ' ') { ev.preventDefault(); handleAction({ action: 'next' }); }
    return;
  }
  if (k >= '1' && k <= '7') {
    const i = Number(k) - 1;
    if (S.hand[i]) { S.selHand = i; S.selBoard = -1; sfx('select'); log('Selected ' + S.hand[i].name + ' (cost ' + S.hand[i].cost + ') — Enter to play'); }
  } else if (k === 'Enter') {
    if (S.selHand >= 0) playCard(S.selHand, 'hero');
    else if (S.selBoard >= 0 && S.board[S.selBoard]) attackWith(S.board[S.selBoard], null);
  } else if (k === ' ') { ev.preventDefault(); endTurn(); }
  else if (k === 'q' || k === 'Q') useRelic(0);
  else if (k === 'w' || k === 'W') useRelic(1);
  else if (k === 'e' || k === 'E') useRelic(2);
  else if (k === 'Tab') {
    ev.preventDefault();
    if (S.board.length) { S.selBoard = (S.selBoard + 1) % S.board.length; S.selHand = -1; }
  }
});
let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  if (S.shotMode < 0) {
    S.time += dt;
    if (S.bannerT > 0) S.bannerT -= dt;
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 22);
    for (const p of S.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.life -= dt; }
    S.particles = S.particles.filter(p => p.life > 0);
    for (const f of S.floaters) { f.y -= 34 * dt; f.life -= dt; }
    S.floaters = S.floaters.filter(f => f.life > 0);
  }
  draw();
  requestAnimationFrame(frame);
}
/* boot: title screen, or a deterministic staged screenshot state */
(function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  startDuel(0, 20261218);
  S.screen = 'title';
  if (shot !== null && shot !== '') stageShot(Math.max(0, Math.min(3, Number(shot) || 0)));
  window.__emberfall = S;
  requestAnimationFrame(frame);
})();
