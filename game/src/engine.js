'use strict';
/* Emberfall Duels — engine: seeded RNG, duel rules, rival AI, relics, campaign. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let UID = 1;
const S = {
  screen: 'title', rival: 0, turn: 1, mana: 3, maxMana: 3, gold: 120, score: 0,
  heroLife: 30, heroMax: 30, heroShield: 0, foeLife: 24, foeMax: 24, foeShield: 0,
  hand: [], foeHand: [], board: [], foeBoard: [], deck: [], foeDeck: [], discard: [], foeDiscard: [],
  relics: [3, 2, 1], selHand: -1, selBoard: -1, log: [], particles: [], floaters: [],
  unlocked: 1, wins: 0, losses: 0, banner: '', bannerT: 0, shake: 0, time: 0,
  shotMode: -1, lastFx: '', suggested: -1, hover: null
};
let rng = mulberry32(20261218);
function shuffle(list, rand) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = list[i]; list[i] = list[j]; list[j] = t;
  }
  return list;
}
function buildDeck(factionBias, rand) {
  const idx = CARD_DEFS.map((d, i) => i);
  const favoured = idx.filter(i => CARD_DEFS[i][1] === factionBias);
  const rest = shuffle(idx.filter(i => CARD_DEFS[i][1] !== factionBias), rand);
  const picks = shuffle(favoured.concat(favoured, rest.slice(0, 14)), rand).slice(0, 30);
  return picks.map(i => makeCard(i, UID++));
}
function log(msg) { S.log.unshift(msg); if (S.log.length > 7) S.log.pop(); }
function burst(x, y, color, n) {
  for (let i = 0; i < (n || 18); i++) {
    const a = rng() * Math.PI * 2, v = 30 + rng() * 130;
    S.particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.7 + rng() * 0.6, color: color, r: 2 + rng() * 3 });
  }
}
function floater(x, y, text, color) { S.floaters.push({ x: x, y: y, text: text, color: color || '#ffe9a8', life: 1.4 }); }
function drawCards(who, n) {
  for (let i = 0; i < n; i++) {
    const deck = who === 'hero' ? S.deck : S.foeDeck;
    const hand = who === 'hero' ? S.hand : S.foeHand;
    if (deck.length && hand.length < 8) hand.push(deck.pop());
  }
}
function startDuel(rivalIndex, seed) {
  rng = mulberry32(seed || (20261218 + rivalIndex * 7919));
  const r = RIVALS[rivalIndex];
  S.rival = rivalIndex; S.screen = 'duel'; S.turn = 1;
  S.maxMana = 3; S.mana = 3; S.heroLife = 30; S.heroMax = 30; S.heroShield = 4;
  S.foeLife = r.life; S.foeMax = r.life; S.foeShield = rivalIndex >= 3 ? 6 : 2;
  S.deck = buildDeck('ember', rng); S.foeDeck = buildDeck(r.faction, rng);
  S.hand = []; S.foeHand = []; S.board = []; S.foeBoard = [];
  S.discard = []; S.foeDiscard = []; S.relics = [3, 2, 1];
  S.selHand = -1; S.selBoard = -1; S.log = []; S.lastFx = '';
  drawCards('hero', 5); drawCards('foe', 5);
  S.banner = 'DUEL ' + (rivalIndex + 1) + ' — ' + r.name.toUpperCase();
  S.bannerT = 2.2;
  log('Duel vs ' + r.name + ' begins — you hold 5 cards');
  log(r.power);
  sfx('deal');
}
function damageHero(who, amount, source) {
  if (amount <= 0) return;
  if (who === 'foe') {
    const absorbed = Math.min(S.foeShield, amount);
    S.foeShield -= absorbed; S.foeLife -= (amount - absorbed);
    floater(150, 118, '-' + amount + (absorbed ? ' (' + absorbed + ' shield)' : ''), '#ffb27a');
    burst(150, 130, '#ff8a3d', 16);
  } else {
    const absorbed = Math.min(S.heroShield, amount);
    S.heroShield -= absorbed; S.heroLife -= (amount - absorbed);
    floater(150, 596, '-' + amount + (absorbed ? ' (' + absorbed + ' shield)' : ''), '#ff9a9a');
    burst(150, 606, '#ff5a5a', 16); S.shake = 6;
  }
  log(source + ' deals ' + amount + ' to ' + (who === 'foe' ? RIVALS[S.rival].name : 'you'));
  checkEnd();
}
function damageCreature(card, amount, owner) {
  const absorbed = Math.min(card.shield || 0, amount);
  card.shield -= absorbed; card.hp -= (amount - absorbed);
  if (card.hp <= 0) {
    const board = owner === 'hero' ? S.board : S.foeBoard;
    const i = board.indexOf(card);
    if (i >= 0) { board.splice(i, 1); (owner === 'hero' ? S.discard : S.foeDiscard).push(card); }
    log(card.name + ' is destroyed');
    if (owner === 'foe') { S.score += 25 + card.cost * 10; S.gold += 6; }
    burst(470, 320, FACTIONS[card.faction].color, 22);
  }
}
function applyEffect(card, owner) {
  const foe = owner === 'hero' ? 'foe' : 'hero';
  const foeBoard = owner === 'hero' ? S.foeBoard : S.board;
  const myBoard = owner === 'hero' ? S.board : S.foeBoard;
  S.lastFx = card.name + ': ' + card.text;
  if (card.effect === 'burn') damageHero(foe, 1 + Math.floor(card.cost / 2), card.name + ' burn');
  else if (card.effect === 'draw') { drawCards(owner, card.cost >= 4 ? 2 : 1); log(card.name + ' draws a card'); }
  else if (card.effect === 'heal') {
    if (owner === 'hero') S.heroLife = Math.min(S.heroMax, S.heroLife + 3);
    else S.foeLife = Math.min(S.foeMax, S.foeLife + 3);
    log(card.name + ' heals its hero 3');
  } else if (card.effect === 'shield') {
    card.shield += 2 + Math.floor(card.cost / 2);
    if (owner === 'hero') S.heroShield += 2; else S.foeShield += 2;
    log(card.name + ' raises shield +' + card.shield);
  } else if (card.effect === 'stun' && foeBoard.length) {
    const t = foeBoard.reduce((a, b) => (b.atk > a.atk ? b : a), foeBoard[0]);
    t.stunned = true; log(card.name + ' stuns ' + t.name);
  } else if (card.effect === 'blast') {
    if (foeBoard.length) {
      const t = foeBoard.reduce((a, b) => (b.hp < a.hp ? b : a), foeBoard[0]);
      log(card.name + ' blasts ' + t.name + ' for 2');
      damageCreature(t, 2, foe);
    } else damageHero(foe, 2, card.name + ' blast');
  } else if (card.effect === 'summon' && myBoard.length < 5) {
    const token = makeCard(card.faction === 'thorn' ? 16 : card.faction === 'void' ? 24 : 8, UID++);
    token.sick = true; myBoard.push(token);
    log(card.name + ' summons ' + token.name);
  }
}
function playCard(handIndex, owner) {
  const hand = owner === 'hero' ? S.hand : S.foeHand;
  const board = owner === 'hero' ? S.board : S.foeBoard;
  const card = hand[handIndex];
  if (!card || board.length >= 5) return false;
  if (owner === 'hero') {
    if (card.cost > S.mana) { log('Not enough mana for ' + card.name + ' (cost ' + card.cost + ')'); sfx('deny'); return false; }
    S.mana -= card.cost;
  }
  hand.splice(handIndex, 1);
  card.sick = true; card.born = S.time;
  board.push(card);
  log((owner === 'hero' ? 'You play ' : RIVALS[S.rival].name + ' plays ') + card.name + ' ' + card.atk + '/' + card.hp);
  burst(470, owner === 'hero' ? 420 : 250, FACTIONS[card.faction].color, 14);
  sfx('play');
  applyEffect(card, owner);
  if (owner === 'hero') { S.score += 10 + card.cost * 5; S.selHand = -1; }
  checkEnd();
  return true;
}
function attackWith(card, target) {
  /* target: enemy creature card, or null for rival hero */
  if (card.sick || card.stunned) { log(card.name + ' cannot attack yet'); return false; }
  card.sick = true;
  if (target) {
    log(card.name + ' attacks ' + target.name + ' (' + card.atk + ' dmg)');
    damageCreature(target, card.atk, 'foe');
    damageCreature(card, target.atk, 'hero');
    burst(470, 300, '#ffe9a8', 20);
  } else {
    log(card.name + ' strikes ' + RIVALS[S.rival].name + ' for ' + card.atk);
    damageHero('foe', card.atk, card.name);
  }
  S.selBoard = -1; sfx('hit');
  checkEnd();
  return true;
}
function useRelic(slot) {
  if (S.screen !== 'duel' || S.relics[slot] <= 0) { if (S.screen === 'duel') log('That relic is spent'); return; }
  S.relics[slot]--;
  const name = RELIC_DEFS[slot][0];
  S.lastFx = name + ': ' + RELIC_DEFS[slot][3];
  if (slot === 0) damageHero('foe', 3, 'Ember Flask');
  else if (slot === 1) { S.heroShield += 5; log('Iron Sigil: +5 shield (now ' + S.heroShield + ')'); }
  else { drawCards('hero', 2); log('Oracle Lens: draw 2 cards'); }
  burst(1080, 430, '#f2c53d', 24); sfx('relic');
  checkEnd();
}
function rivalPower() {
  const r = RIVALS[S.rival];
  if (S.rival === 0) damageHero('hero', 1, 'Kindle');
  else if (S.rival === 1) drawCards('foe', 1);
  else if (S.rival === 2) S.foeLife = Math.min(S.foeMax, S.foeLife + 2);
  else if (S.rival === 3) S.foeShield += 2;
  else if (S.board.length) { const t = S.board[0]; t.stunned = true; log('Eclipse stuns ' + t.name); }
  log(r.name + ' — ' + r.power);
}
function endTurn() {
  if (S.screen !== 'duel') return;
  S.selHand = -1; S.selBoard = -1;
  log('— ' + RIVALS[S.rival].name + ' takes turn ' + S.turn + ' —');
  rivalPower();
  /* rival plays affordable cards, strongest first */
  let foeMana = Math.min(10, 2 + S.turn);
  let guard = 0;
  while (guard++ < 4) {
    let best = -1;
    for (let i = 0; i < S.foeHand.length; i++) {
      if (S.foeHand[i].cost <= foeMana && (best < 0 || S.foeHand[i].cost > S.foeHand[best].cost)) best = i;
    }
    if (best < 0 || S.foeBoard.length >= 5) break;
    foeMana -= S.foeHand[best].cost;
    if (!playCard(best, 'foe')) break;
    if (S.screen !== 'duel') return;
  }
  /* rival attacks: face if aggressive or board empty, else trade */
  const agg = RIVALS[S.rival].agg;
  for (const c of S.foeBoard.slice()) {
    if (c.sick || c.stunned || S.screen !== 'duel') continue;
    c.sick = true;
    if (!S.board.length || rng() < agg) damageHero('hero', c.atk, c.name);
    else {
      const t = S.board.reduce((a, b) => (b.atk > a.atk ? b : a), S.board[0]);
      log(c.name + ' attacks your ' + t.name);
      damageCreature(t, c.atk, 'hero');
      damageCreature(c, t.atk, 'foe');
    }
  }
  if (S.screen !== 'duel') return;
  S.turn++;
  S.maxMana = Math.min(10, S.maxMana + 1);
  S.mana = S.maxMana;
  for (const c of S.board) { c.sick = false; if (c.stunned) c.stunned = false; }
  for (const c of S.foeBoard) { c.sick = false; if (c.stunned) c.stunned = false; }
  drawCards('hero', 1); drawCards('foe', 1);
  S.score += 15;
  log('Turn ' + S.turn + ' — mana ' + S.mana + '/' + S.maxMana + ', you draw a card');
  sfx('turn');
}
function checkEnd() {
  if (S.screen !== 'duel') return;
  if (S.foeLife <= 0) {
    S.screen = 'win'; S.wins++;
    S.score += 300 + S.heroLife * 10 + S.rival * 150;
    S.gold += 60 + S.rival * 40;
    S.unlocked = Math.max(S.unlocked, Math.min(5, S.rival + 2));
    S.banner = 'VICTORY — ' + RIVALS[S.rival].medal.toUpperCase() + ' EARNED';
    log('You defeat ' + RIVALS[S.rival].name + '!');
    burst(470, 330, '#f2c53d', 70); burst(300, 250, '#ff8a3d', 50); burst(650, 250, '#62c94e', 50);
    sfx('win');
  } else if (S.heroLife <= 0) {
    S.screen = 'loss'; S.losses++;
    S.banner = 'DEFEAT — ' + RIVALS[S.rival].name.toUpperCase() + ' PREVAILS';
    log(RIVALS[S.rival].name + ' defeats you. Rematch awaits.');
    burst(470, 400, '#b06ee8', 50);
    sfx('loss');
  }
}
/* ---- staged screenshot states: deterministic, built from the real rules ---- */
function stagedCard(def, atk, hp, extra) {
  const c = makeCard(def, UID++);
  if (atk !== undefined) c.atk = atk;
  if (hp !== undefined) { c.hp = hp; c.maxHp = Math.max(c.maxHp, hp); }
  c.sick = false;
  if (extra) Object.assign(c, extra);
  return c;
}
function stageShot(n) {
  S.shotMode = n; S.time = 12.5; S.particles = []; S.floaters = [];
  if (n === 0) {
    startDuel(1, 424242);
    S.turn = 6; S.mana = 5; S.maxMana = 7; S.heroLife = 24; S.heroShield = 6;
    S.foeLife = 19; S.foeShield = 4; S.score = 1240; S.gold = 186; S.wins = 1;
    S.hand = [7, 11, 17, 27, 33, 4].map(d => stagedCard(d));
    S.foeHand = [9, 12, 14, 10, 13].map(d => stagedCard(d));
    S.board = [stagedCard(5, 3, 4, { shield: 3 }), stagedCard(18, 5, 8), stagedCard(26, 4, 5, { shield: 2 }), stagedCard(1, 3, 2)];
    S.foeBoard = [stagedCard(10, 5, 3, { stunned: true }), stagedCard(9, 2, 6, { shield: 4 }), stagedCard(15, 2, 4)];
    S.selHand = 0; S.suggested = 1; S.relics = [3, 2, 1];
    S.lastFx = 'Reef Guardian: Shield +4 when played';
    S.log = ['Storm Eel is STUNNED — safe to strike Captain Brine', 'You play Moss Giant 5/10 — heal your hero 4', 'Captain Brine raises Reef Guardian shield +4', 'Ash Hound strikes Captain Brine for 3', 'Turn 6 — mana 5/7, you draw Ember Titan'];
    S.banner = ''; S.bannerT = 0;
  } else if (n === 1) {
    startDuel(3, 777001);
    S.turn = 9; S.mana = 3; S.maxMana = 9; S.heroLife = 17; S.heroShield = 9;
    S.foeLife = 22; S.foeShield = 11; S.score = 2680; S.gold = 342; S.wins = 3; S.unlocked = 4;
    S.hand = [27, 23, 34, 6, 20].map(d => stagedCard(d));
    S.foeHand = [32, 35, 33, 30].map(d => stagedCard(d));
    S.board = [stagedCard(3, 6, 4, { burn: 2 }), stagedCard(22, 3, 8, { shield: 5 }), stagedCard(29, 2, 5), stagedCard(33, 5, 6)];
    S.foeBoard = [stagedCard(34, 8, 9, { shield: 6 }), stagedCard(32, 3, 4, { shield: 3 }), stagedCard(26, 4, 3, { stunned: true }), stagedCard(13, 4, 5)];
    S.selBoard = 0; S.suggested = 0; S.relics = [2, 1, 1];
    S.lastFx = 'Ember Flask used: 3 dmg to The Gilded Broker';
    S.log = ['Ember Flask ×2 left — Broker shield cracked 14→11', 'Pyre Phoenix burns for 2 — burn ticks at turn end', 'Vault Dragon guards the lane with shield +6', 'Iron Sigil: +5 shield (now 9)', 'Turn 9 — mana 3/9 after Eclipse Dragon line'];
    S.banner = 'RELIC: EMBER FLASK!'; S.bannerT = 1.6;
  } else if (n === 2) {
    startDuel(2, 909090);
    S.turn = 11; S.mana = 6; S.maxMana = 10; S.heroLife = 14; S.heroShield = 3;
    S.foeLife = 0; S.foeShield = 0; S.score = 3910; S.gold = 428; S.wins = 3; S.unlocked = 4;
    S.hand = [17, 21, 8, 30].map(d => stagedCard(d));
    S.foeHand = [19, 22, 16].map(d => stagedCard(d));
    S.board = [stagedCard(18, 5, 7), stagedCard(23, 8, 6, { shield: 2 }), stagedCard(4, 4, 3), stagedCard(12, 3, 2)];
    S.foeBoard = [stagedCard(20, 6, 4), stagedCard(16, 2, 2)];
    S.relics = [1, 2, 0]; S.suggested = -1;
    S.lastFx = 'Thorn Queen summons two 2/2 Thorn Cubs';
    S.log = ['Thorn Queen strikes Old Mother Briar for 8 — lethal!', 'Moss Giant heals your hero 4', 'Elder Treant shield +5 absorbs the viper', 'Turn 11 — the Thornwood bows'];
    S.screen = 'win';
    S.banner = 'VICTORY — VERDANT CROWN EARNED'; S.bannerT = 2;
  } else {
    startDuel(4, 313131);
    S.turn = 13; S.mana = 2; S.maxMana = 10; S.heroLife = 0; S.heroShield = 0;
    S.foeLife = 9; S.foeShield = 5; S.score = 5120; S.gold = 510; S.wins = 4; S.losses = 1; S.unlocked = 5;
    S.hand = [7, 11, 27].map(d => stagedCard(d));
    S.foeHand = [27, 25, 30, 24].map(d => stagedCard(d));
    S.board = [stagedCard(18, 5, 3, { stunned: true }), stagedCard(26, 4, 2)];
    S.foeBoard = [stagedCard(27, 10, 8, { shield: 5 }), stagedCard(25, 6, 4), stagedCard(31, 5, 7), stagedCard(28, 5, 2)];
    S.relics = [0, 0, 1]; S.suggested = -1;
    S.lastFx = 'Eclipse Dragon: Burn 5 dmg to your hero';
    S.log = ['Eclipse Dragon burn 5 — your hero falls at 0 life', 'Eclipse stuns Moss Giant for the final turn', 'Vael at 9 life — so close. Rematch with a burn deck', 'Turn 13 — the eclipse completes'];
    S.screen = 'loss';
    S.banner = 'DEFEAT — VAEL PREVAILS'; S.bannerT = 2;
  }
  /* plausible late-duel deck/discard counts for the staged frame */
  const counts = [[17, 6, 18, 5], [11, 12, 12, 11], [8, 15, 9, 14], [5, 19, 7, 17]][n];
  S.deck = S.deck.slice(0, counts[0]); S.discard = S.deck.slice(0, counts[1]);
  S.foeDeck = S.foeDeck.slice(0, counts[2]); S.foeDiscard = S.foeDeck.slice(0, counts[3]);
  /* deterministic ember motes for the staged frame */
  const moteRng = mulberry32(99 + n);
  for (let i = 0; i < 90; i++) {
    S.particles.push({ x: moteRng() * 1280, y: moteRng() * 720, vx: 0, vy: 0, life: 9, color: i % 3 ? '#ffb27a' : '#ffe9a8', r: 1 + moteRng() * 2.4 });
  }
}
