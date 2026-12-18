'use strict';
/* Emberfall Duels — render: dense tavern table, procedural card art, portraits, HUD. */
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
let HIT = [];
const speckleRng = mulberry32(1234567);
const SPECKLES = [];
for (let i = 0; i < 2600; i++) SPECKLES.push([speckleRng() * 936, speckleRng() * 720, speckleRng()]);
const COINS = [];
for (let i = 0; i < 46; i++) COINS.push([20 + speckleRng() * 900, 16 + speckleRng() * 688, 4 + speckleRng() * 6]);
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function txt(s, x, y, size, color, align, bold) {
  ctx.font = (bold ? 'bold ' : '') + size + 'px Georgia, serif';
  ctx.fillStyle = color || '#f5e6c8';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function wrap(s, x, y, maxW, size, color, lh, align) {
  ctx.font = size + 'px Georgia, serif';
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) {
      txt(line.trim(), x, yy, size, color, align || 'left'); line = ''; yy += lh;
    }
    line += w + ' ';
  }
  if (line.trim()) txt(line.trim(), x, yy, size, color, align || 'left');
  return yy;
}
function panel(x, y, w, h, fill, edge) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  rr(x, y, w, h, 10); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  rr(x, y, w, h, 10); ctx.strokeStyle = edge || '#8a5a2b'; ctx.lineWidth = 2; ctx.stroke();
  rr(x + 4, y + 4, w - 8, h - 8, 7); ctx.strokeStyle = 'rgba(255,217,168,.22)'; ctx.lineWidth = 1; ctx.stroke();
}
function gem(x, y, r, color, label, labelColor) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.85, y - r * 0.25); ctx.lineTo(x + r * 0.55, y + r);
  ctx.lineTo(x - r * 0.55, y + r); ctx.lineTo(x - r * 0.85, y - r * 0.25); ctx.closePath();
  const g = ctx.createLinearGradient(x, y - r, x, y + r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, color); g.addColorStop(1, '#201008');
  ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 1.6; ctx.stroke();
  txt(label, x, y + 1, r * 1.05, labelColor || '#fff8e6', 'center', true);
}
function drawTable() {
  /* wooden tavern surround */
  const wood = ctx.createLinearGradient(0, 0, 1280, 720);
  wood.addColorStop(0, '#4a2410'); wood.addColorStop(0.5, '#331708'); wood.addColorStop(1, '#201006');
  ctx.fillStyle = wood; ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2;
  for (let y = 36; y < 720; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(936, y + 8); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,190,110,.10)';
  for (let i = 0; i < 60; i++) {
    const y = (i * 53) % 720;
    ctx.beginPath(); ctx.moveTo((i * 137) % 900, y); ctx.bezierCurveTo(300, y + 6, 600, y - 6, 936, y + 3); ctx.stroke();
  }
  /* green-bronze felt with diamond weave */
  const felt = ctx.createRadialGradient(470, 360, 80, 470, 360, 620);
  felt.addColorStop(0, '#1d6a52'); felt.addColorStop(0.55, '#14503e'); felt.addColorStop(1, '#0a2e26');
  rr(14, 12, 908, 696, 26); ctx.fillStyle = felt; ctx.fill();
  ctx.save(); rr(14, 12, 908, 696, 26); ctx.clip();
  ctx.strokeStyle = 'rgba(255,233,168,.07)'; ctx.lineWidth = 1;
  for (let x = -720; x < 1000; x += 34) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 720, 720); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 720, 0); ctx.lineTo(x, 720); ctx.stroke();
  }
  for (const s of SPECKLES) {
    ctx.fillStyle = s[2] > 0.5 ? 'rgba(255,240,200,.10)' : 'rgba(0,0,0,.16)';
    ctx.fillRect(s[0] + 14, s[1], 2, 2);
  }
  /* lamp light pools */
  for (const p of [[180, 150, 260], [760, 130, 240], [470, 380, 340], [180, 590, 240], [780, 600, 250]]) {
    const lg = ctx.createRadialGradient(p[0], p[1], 10, p[0], p[1], p[2]);
    lg.addColorStop(0, 'rgba(255,190,90,.30)'); lg.addColorStop(0.6, 'rgba(255,150,60,.10)'); lg.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = lg; ctx.fillRect(p[0] - p[2], p[1] - p[2], p[2] * 2, p[2] * 2);
  }
  /* centre duelling ring + faction runes */
  ctx.strokeStyle = 'rgba(242,197,61,.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(470, 362, 300, 118, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,168,.25)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(470, 362, 282, 106, 0, 0, Math.PI * 2); ctx.stroke();
  const suits = ['◆', '●', '▲', '★', '✦'];
  const cols = ['#ff7a2f', '#2fb7d8', '#62c94e', '#b06ee8', '#f2c53d'];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    txt(suits[i % 5], 470 + Math.cos(a) * 300, 362 + Math.sin(a) * 118, 17, cols[i % 5], 'center', true);
  }
  ctx.restore();
  rr(14, 12, 908, 696, 26); ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4; ctx.stroke();
  rr(24, 22, 888, 676, 20); ctx.strokeStyle = 'rgba(255,217,168,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
  drawProps();
}
function candle(x, y, s) {
  ctx.fillStyle = '#e8dcc0'; rr(x - 7 * s, y, 14 * s, 34 * s, 3); ctx.fill();
  ctx.fillStyle = '#c9b48a'; rr(x - 7 * s, y + 8 * s, 14 * s, 4 * s, 2); ctx.fill();
  const fl = 1 + Math.sin(S.time * 7 + x) * 0.14;
  const g = ctx.createRadialGradient(x, y - 12 * s, 2, x, y - 12 * s, 34 * s);
  g.addColorStop(0, 'rgba(255,220,130,.95)'); g.addColorStop(0.4, 'rgba(255,150,50,.45)'); g.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 12 * s, 34 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c0';
  ctx.beginPath(); ctx.ellipse(x, y - 11 * s, 4.5 * s, 9 * s * fl, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff9a2f';
  ctx.beginPath(); ctx.ellipse(x, y - 7 * s, 2.6 * s, 5 * s * fl, 0, 0, Math.PI * 2); ctx.fill();
}
function drawProps() {
  candle(52, 300, 1); candle(884, 300, 1); candle(52, 452, 0.85); candle(884, 452, 0.85);
  /* coin piles + chips along the rails */
  for (const c of COINS) {
    if (c[0] > 210 && c[0] < 740 && c[1] > 150 && c[1] < 540) continue;
    ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2);
    ctx.fillStyle = '#d8a83a'; ctx.fill(); ctx.strokeStyle = '#8a6414'; ctx.lineWidth = 1; ctx.stroke();
    txt('✦', c[0], c[1] + 1, c[2] * 1.1, '#7a5410', 'center', true);
  }
  const chipCols = ['#c93a3a', '#2f6ad8', '#2fae5a', '#7a3ad8', '#e8e0d0'];
  for (let i = 0; i < 15; i++) {
    const x = 838 + (i % 3) * 30, y = 168 + Math.floor(i / 3) * 17;
    ctx.beginPath(); ctx.ellipse(x, y, 13, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = chipCols[i % 5]; ctx.fill(); ctx.strokeStyle = '#fff8e6'; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
  }
  /* spell book + potion bottles, bottom-left rail */
  ctx.save(); ctx.translate(120, 500); ctx.rotate(-0.16);
  panel(-42, -26, 84, 54, '#5a1a2e', '#c9973f');
  txt('✦', 0, -4, 26, '#f2c53d', 'center', true);
  txt('DUEL', 0, 16, 11, '#ffd9a8', 'center', true);
  ctx.restore();
  for (const b of [[196, 512, '#62c94e'], [222, 520, '#b06ee8'], [720, 512, '#2fb7d8']]) {
    ctx.fillStyle = 'rgba(230,245,255,.35)'; rr(b[0] - 9, b[1] - 24, 18, 34, 7); ctx.fill();
    ctx.fillStyle = b[2]; rr(b[0] - 7, b[1] - 8, 14, 16, 5); ctx.fill();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(b[0] - 4, b[1] - 32, 8, 9);
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(b[0] - 3, b[1] - 2, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  /* deck + discard piles with counts */
  drawPile(852, 548, S.deck.length, 'YOUR DECK', '#7a2408');
  drawPile(852, 636, S.discard.length, 'DISCARD', '#333a4a');
  drawPile(84, 190, S.foeDeck.length, 'RIVAL DECK', '#42146e');
}
function drawPile(x, y, count, label, color) {
  for (let i = 0; i < 4; i++) {
    rr(x - 30 + i * 2, y - 40 - i * 3, 60, 80, 7);
    ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  txt('◆', x, y - 16, 24, '#f2c53d', 'center', true);
  txt(String(count), x, y + 12, 19, '#fff8e6', 'center', true);
  txt(label, x, y + 34, 10, '#ffd9a8', 'center', true);
}
function portrait(rival, x, y, r, isHero) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  const g = ctx.createLinearGradient(x, y - r, x, y + r);
  g.addColorStop(0, isHero ? '#7a3a10' : rival.hue); g.addColorStop(1, '#160b12');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, d = (i * 37) % r;
    txt(i % 4 ? '·' : '✦', x + Math.cos(a) * d, y + Math.sin(a) * d, 12, 'rgba(255,240,200,.8)', 'center');
  }
  /* cloak + shoulders */
  ctx.fillStyle = isHero ? '#5a2410' : '#241226';
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.95, r * 0.85, r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isHero ? '#c9973f' : rival.hue;
  ctx.beginPath(); ctx.moveTo(x - r * 0.5, y + r); ctx.lineTo(x, y + r * 0.42); ctx.lineTo(x + r * 0.5, y + r); ctx.closePath(); ctx.fill();
  /* face */
  ctx.fillStyle = isHero ? '#e8b088' : rival.skin;
  ctx.beginPath(); ctx.ellipse(x, y - r * 0.08, r * 0.42, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
  /* hair / hood / horns by rival */
  ctx.fillStyle = isHero ? '#3a2410' : rival.hair;
  ctx.beginPath(); ctx.ellipse(x, y - r * 0.44, r * 0.5, r * 0.34, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - r * 0.5, y - r * 0.46, r * 0.18, r * 0.72);
  ctx.fillRect(x + r * 0.32, y - r * 0.46, r * 0.18, r * 0.72);
  if (!isHero && S.rival === 4) {
    ctx.strokeStyle = '#e8d8ff'; ctx.lineWidth = 5;
    for (const sgn of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(x + sgn * r * 0.34, y - r * 0.52);
      ctx.quadraticCurveTo(x + sgn * r * 0.85, y - r * 0.95, x + sgn * r * 0.62, y - r * 1.05); ctx.stroke();
    }
  }
  if (!isHero && S.rival === 1) { /* captain hat */
    ctx.fillStyle = '#123a4a'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.52, r * 0.62, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    txt('⚓', x, y - r * 0.56, r * 0.34, '#f2c53d', 'center', true);
  }
  if (isHero) { /* hero circlet */
    ctx.strokeStyle = '#f2c53d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y - r * 0.3, r * 0.44, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    gem(x, y - r * 0.68, 8, '#ff7a2f', '◆');
  }
  /* eyes, brows, mouth */
  ctx.fillStyle = '#1a0d08';
  ctx.beginPath(); ctx.ellipse(x - r * 0.17, y - r * 0.1, r * 0.055, r * 0.075, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + r * 0.17, y - r * 0.1, r * 0.055, r * 0.075, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(26,13,8,.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - r * 0.26, y - r * 0.24); ctx.lineTo(x - r * 0.08, y - r * 0.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + r * 0.26, y - r * 0.24); ctx.lineTo(x + r * 0.08, y - r * 0.2); ctx.stroke();
  ctx.strokeStyle = '#8a3a2a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y + r * 0.16, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,217,168,.45)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function cardArt(card, x, y, w, h) {
  const f = FACTIONS[card.faction];
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, f.dark); g.addColorStop(0.55, f.color); g.addColorStop(1, '#160b12');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const r = mulberry32(card.def * 131 + 7);
  for (let i = 0; i < 22; i++) txt(i % 5 ? '·' : '✦', x + r() * w, y + r() * h * 0.6, 10, 'rgba(255,248,230,.85)', 'center');
  ctx.fillStyle = 'rgba(255,248,220,.92)';
  ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.24, w * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x + w * 0.3, y + h * 0.52); ctx.lineTo(x + w * 0.55, y + h * 0.78);
  ctx.lineTo(x + w * 0.8, y + h * 0.48); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  /* creature silhouette, five body plans */
  const cx = x + w / 2, cy = y + h * 0.62, s = w / 90, kind = card.def % 5;
  ctx.fillStyle = 'rgba(12,6,14,.92)';
  ctx.strokeStyle = 'rgba(12,6,14,.92)';
  if (kind === 0) { /* dragon */
    ctx.beginPath(); ctx.ellipse(cx, cy, 24 * s, 15 * s, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 6 * s, cy - 8 * s); ctx.lineTo(cx - 44 * s, cy - 38 * s); ctx.lineTo(cx - 18 * s, cy + 2 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 8 * s, cy - 10 * s); ctx.lineTo(cx + 42 * s, cy - 40 * s); ctx.lineTo(cx + 20 * s, cy); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 26 * s, cy - 14 * s, 11 * s, 8 * s, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(cx - 22 * s, cy + 6 * s);
    ctx.quadraticCurveTo(cx - 44 * s, cy + 18 * s, cx - 38 * s, cy + 30 * s); ctx.stroke();
  } else if (kind === 1) { /* beast */
    ctx.beginPath(); ctx.ellipse(cx, cy, 27 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 28 * s, cy - 12 * s, 12 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
    for (const dx of [-18, -6, 12, 22]) ctx.fillRect(cx + dx * s - 3 * s, cy + 8 * s, 6 * s, 20 * s);
    ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(cx - 26 * s, cy - 4 * s);
    ctx.quadraticCurveTo(cx - 42 * s, cy - 20 * s, cx - 36 * s, cy - 32 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 24 * s, cy - 20 * s); ctx.lineTo(cx + 18 * s, cy - 34 * s); ctx.lineTo(cx + 32 * s, cy - 30 * s); ctx.closePath(); ctx.fill();
  } else if (kind === 2) { /* knight */
    ctx.beginPath(); ctx.moveTo(cx - 14 * s, cy + 30 * s); ctx.lineTo(cx - 10 * s, cy - 16 * s);
    ctx.lineTo(cx + 10 * s, cy - 16 * s); ctx.lineTo(cx + 14 * s, cy + 30 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 26 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, cy - 46 * s); ctx.lineTo(cx - 5 * s, cy - 32 * s); ctx.lineTo(cx + 8 * s, cy - 34 * s); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(cx + 12 * s, cy - 8 * s); ctx.lineTo(cx + 34 * s, cy - 34 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 24 * s, cy - 14 * s); ctx.lineTo(cx - 10 * s, cy - 14 * s);
    ctx.lineTo(cx - 12 * s, cy + 16 * s); ctx.lineTo(cx - 22 * s, cy + 16 * s); ctx.closePath(); ctx.fill();
  } else if (kind === 3) { /* serpent */
    ctx.lineWidth = 13 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 34 * s, cy + 26 * s);
    ctx.bezierCurveTo(cx - 10 * s, cy - 26 * s, cx + 22 * s, cy + 22 * s, cx + 26 * s, cy - 22 * s); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx + 28 * s, cy - 28 * s, 12 * s, 9 * s, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3 * s; ctx.strokeStyle = '#ff5a5a';
    ctx.beginPath(); ctx.moveTo(cx + 38 * s, cy - 30 * s); ctx.lineTo(cx + 48 * s, cy - 34 * s); ctx.stroke();
  } else { /* golem / spirit */
    ctx.beginPath(); ctx.ellipse(cx, cy - 4 * s, 22 * s, 26 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 36 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 18 * s, cy - 12 * s); ctx.lineTo(cx - 36 * s, cy + 16 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 18 * s, cy - 12 * s); ctx.lineTo(cx + 36 * s, cy + 16 * s); ctx.stroke();
    ctx.fillStyle = f.color;
    ctx.beginPath(); ctx.arc(cx, cy - 2 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  }
  /* glowing eyes */
  ctx.fillStyle = '#ffe95a';
  const ex = kind === 1 ? cx + 32 * s : kind === 3 ? cx + 31 * s : cx + 4 * s;
  const ey = kind === 2 ? cy - 27 * s : kind === 4 ? cy - 38 * s : cy - 16 * s;
  ctx.beginPath(); ctx.arc(ex, ey, 2.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ex - 9 * s, ey, 2.6 * s, 0, Math.PI * 2); ctx.fill();
}
function drawCard(card, x, y, w, h, opts) {
  opts = opts || {};
  const f = FACTIONS[card.faction];
  ctx.save();
  if (opts.tilt) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.tilt); ctx.translate(-x - w / 2, -y - h / 2); }
  ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = opts.lift ? 22 : 10; ctx.shadowOffsetY = opts.lift ? 12 : 5;
  rr(x, y, w, h, 10);
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, f.pale); bg.addColorStop(0.35, '#f7ead0'); bg.addColorStop(1, '#d8bd8e');
  ctx.fillStyle = bg; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  rr(x, y, w, h, 10); ctx.strokeStyle = opts.selected ? '#ffe95a' : f.dark; ctx.lineWidth = opts.selected ? 4 : 2.5; ctx.stroke();
  if (opts.selected) { rr(x - 5, y - 5, w + 10, h + 10, 13); ctx.strokeStyle = 'rgba(255,233,90,.55)'; ctx.lineWidth = 3; ctx.stroke(); }
  /* name banner */
  rr(x + 4, y + 4, w - 8, h * 0.15, 6); ctx.fillStyle = f.dark; ctx.fill();
  let nameSize = w > 100 ? 13.5 : 11.5;
  const name = card.name;
  ctx.font = 'bold ' + nameSize + 'px Georgia, serif';
  while (ctx.measureText(name).width > w - 36 && nameSize > 8) {
    nameSize -= 0.5;
    ctx.font = 'bold ' + nameSize + 'px Georgia, serif';
  }
  txt(name, x + w / 2 + 7, y + h * 0.078, nameSize, '#fff8e6', 'center', true);
  /* art window */
  ctx.save(); rr(x + 6, y + h * 0.17, w - 12, h * 0.42, 6); ctx.clip();
  cardArt(card, x + 6, y + h * 0.17, w - 12, h * 0.42);
  ctx.restore();
  rr(x + 6, y + h * 0.17, w - 12, h * 0.42, 6); ctx.strokeStyle = f.dark; ctx.lineWidth = 1.6; ctx.stroke();
  /* faction suit strip */
  rr(x + 6, y + h * 0.605, w - 12, h * 0.105, 5); ctx.fillStyle = f.color; ctx.fill();
  txt(f.suit + ' ' + f.name.toUpperCase() + ' · ' + card.effect.toUpperCase(), x + w / 2, y + h * 0.66, w > 100 ? 11 : 9.5, '#1a0d08', 'center', true);
  wrap(card.text, x + w / 2, y + h * 0.755, w - 16, w > 100 ? 10.5 : 9, '#3a2410', 12, 'center');
  /* cost gem top-left, atk bottom-left, hp bottom-right */
  gem(x + 15, y + 15, 14, '#2f6ad8', String(card.cost));
  gem(x + 16, y + h - 15, 15, '#c93a1e', String(card.atk));
  gem(x + w - 16, y + h - 15, 15, card.hp < card.maxHp ? '#c93a3a' : '#2fae5a', String(card.hp));
  if (card.shield > 0) {
    ctx.beginPath(); ctx.arc(x + w - 14, y + 16, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#2fb7d8'; ctx.fill(); ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 2; ctx.stroke();
    txt('⛨' + card.shield, x + w - 14, y + 17, 11, '#062a38', 'center', true);
  }
  if (card.stunned) {
    rr(x + 8, y + h * 0.2, w - 16, 20, 6); ctx.fillStyle = 'rgba(66,20,110,.92)'; ctx.fill();
    txt('★ STUNNED ★', x + w / 2, y + h * 0.2 + 10, 12, '#ecd6ff', 'center', true);
  }
  if (card.burn > 0) txt('🔥 BURN ' + card.burn, x + w / 2, y + h * 0.2 + 10, 12, '#ffb27a', 'center', true);
  if (opts.dim) { rr(x, y, w, h, 10); ctx.fillStyle = 'rgba(10,6,14,.42)'; ctx.fill(); }
  if (opts.key) {
    ctx.beginPath(); ctx.arc(x + w / 2, y - 12, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#201008'; ctx.fill(); ctx.strokeStyle = '#f2c53d'; ctx.lineWidth = 2; ctx.stroke();
    txt(opts.key, x + w / 2, y - 11, 12, '#ffe9a8', 'center', true);
  }
  ctx.restore();
}
function callout(x, y, label, sub, tx, ty, color) {
  ctx.strokeStyle = color || '#ffe95a'; ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(tx, ty, 5, 0, Math.PI * 2); ctx.fillStyle = color || '#ffe95a'; ctx.fill();
  ctx.font = 'bold 12.5px Georgia, serif'; const lw = ctx.measureText(label).width;
  ctx.font = '11px Georgia, serif'; const sw = ctx.measureText(sub).width;
  const w = Math.min(300, Math.max(lw, sw, 120) + 22);
  panel(x, y, w, 40, 'rgba(24,12,20,.93)', color || '#ffe95a');
  txt(label, x + 10, y + 13, 12.5, '#fff8e6', 'left', true);
  txt(sub, x + 10, y + 29, 11, '#ffd9a8', 'left');
}
function lifeBar(x, y, w, life, max, shield, color) {
  rr(x, y, w, 16, 8); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill();
  const frac = Math.max(0, Math.min(1, life / max));
  if (frac > 0) { rr(x + 2, y + 2, (w - 4) * frac, 12, 6); ctx.fillStyle = color; ctx.fill(); }
  rr(x, y, w, 16, 8); ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 1.5; ctx.stroke();
  txt('♥ ' + Math.max(0, life) + ' / ' + max + (shield ? '   ⛨ ' + shield : ''), x + w / 2, y + 9, 13, '#fff8e6', 'center', true);
}
function drawHeroPlates() {
  const r = RIVALS[S.rival];
  portrait(r, 96, 84, 52, false);
  panel(158, 34, 196, 100, 'rgba(24,12,20,.9)', r.hue);
  txt(r.name, 168, 52, 16, '#fff8e6', 'left', true);
  txt(r.title, 168, 71, 11, '#ffd9a8', 'left');
  txt(FACTIONS[r.faction].suit + ' ' + r.style, 168, 88, 11, FACTIONS[r.faction].pale, 'left');
  lifeBar(168, 102, 176, S.foeLife, S.foeMax, S.foeShield, '#c93a3a');
  HIT.push({ x: 44, y: 32, w: 310, h: 104, action: 'foeHero' });
  portrait(r, 96, 636, 52, true);
  panel(158, 586, 196, 100, 'rgba(24,12,20,.9)', '#f2c53d');
  txt('YOU — Ember Duelist', 168, 604, 15, '#fff8e6', 'left', true);
  txt('Score ' + S.score + '   ·   Gold ' + S.gold + ' ✦', 168, 623, 12, '#ffd9a8', 'left');
  txt('Mana ' + S.mana + '/' + S.maxMana + '   Turn ' + S.turn, 168, 640, 12, '#a8d8ff', 'left', true);
  lifeBar(168, 654, 176, S.heroLife, S.heroMax, S.heroShield, '#2fae5a');
}
function drawHandsAndBoard() {
  /* rival hand, face-up and readable across the top */
  txt('RIVAL HAND — ' + S.foeHand.length + ' cards', 600, 26, 12, '#ffd9a8', 'center', true);
  S.foeHand.forEach((c, i) => {
    const x = 600 - (S.foeHand.length * 96) / 2 + i * 96;
    drawCard(c, x, 38, 88, 122, { tilt: (i - (S.foeHand.length - 1) / 2) * 0.02, dim: S.screen !== 'duel' });
  });
  /* lane labels */
  panel(372, 168, 196, 24, 'rgba(24,12,20,.85)', '#b06ee8');
  txt('▲ RIVAL LANE — ' + S.foeBoard.length + '/5', 470, 181, 12, '#ecd6ff', 'center', true);
  panel(322, 478, 296, 24, 'rgba(24,12,20,.85)', '#62c94e');
  txt('▼ YOUR LANE — ' + S.board.length + '/5 · hand below, keys 1-7', 470, 491, 12, '#dcffc8', 'center', true);
  /* empty lane slots */
  for (let i = 0; i < 5; i++) {
    for (const y of [198, 338]) {
      const x = 470 - 270 + i * 112;
      rr(x, y, 100, 132, 10);
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,233,168,.35)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
      txt('✦', x + 50, y + 66, 20, 'rgba(255,233,168,.35)', 'center');
    }
  }
  S.foeBoard.forEach((c, i) => {
    const x = 470 - 270 + i * 112;
    drawCard(c, x, 198, 100, 132, { selected: S.suggested === i && S.screen === 'duel' });
    HIT.push({ x: x, y: 198, w: 100, h: 132, action: 'foeCreature', index: i });
  });
  S.board.forEach((c, i) => {
    const x = 470 - 270 + i * 112;
    drawCard(c, x, 338, 100, 132, { selected: S.selBoard === i, dim: c.sick && S.screen === 'duel' && S.shotMode < 0 });
    HIT.push({ x: x, y: 338, w: 100, h: 132, action: 'myCreature', index: i });
  });
  /* player hand, big along the bottom */
  S.hand.forEach((c, i) => {
    const w = 106, gap = 112;
    const x = 470 - (S.hand.length * gap) / 2 + i * gap;
    const lift = S.selHand === i ? -26 : 0;
    drawCard(c, x, 536 + lift, w, 156, {
      selected: S.selHand === i, lift: S.selHand === i, key: String(i + 1),
      tilt: (i - (S.hand.length - 1) / 2) * 0.018, dim: c.cost > S.mana && S.screen === 'duel'
    });
    HIT.push({ x: x, y: 536 + lift, w: w, h: 156, action: 'hand', index: i });
  });
  /* end turn button */
  const bx = 776, by = 478;
  panel(bx, by, 132, 40, S.screen === 'duel' ? '#7a2408' : 'rgba(40,30,30,.9)', '#f2c53d');
  txt('END TURN ⏎', bx + 66, by + 14, 15, '#fff8e6', 'center', true);
  txt('Space', bx + 66, by + 30, 10.5, '#ffd9a8', 'center');
  HIT.push({ x: bx, y: by, w: 132, h: 40, action: 'endTurn' });
}
function drawAnnotations() {
  if (S.screen === 'win' || S.screen === 'loss') return;
  const foe = S.foeBoard[S.suggested] || S.foeBoard[0];
  if (foe) {
    const i = S.foeBoard.indexOf(foe);
    callout(28, 356, '★ SUGGESTED TARGET', foe.name + ' ' + foe.atk + '/' + foe.hp + (foe.stunned ? ' — stunned!' : ''), 250 + i * 112, 264, '#ffe95a');
  }
  if (S.board[0]) {
    const c = S.board[0];
    callout(700, 356, '⛨ SHIELD WALL', c.name + ' shield +' + c.shield + ' · ' + c.atk + '/' + c.hp, 250, 404, '#2fb7d8');
  }
  if (S.lastFx) callout(28, 150, '✦ EFFECT RESOLVED', S.lastFx.slice(0, 42), 470, 198, '#f2c53d');
  const burning = S.board.find(c => c.burn > 0) || S.foeBoard.find(c => c.burn > 0);
  if (burning) callout(700, 150, '🔥 BURN ACTIVE', burning.name + ' takes ' + burning.burn + ' at turn end', 470, 338, '#ff7a2f');
  else callout(700, 150, '◆ LANE RULE', 'Creatures block — strike hero when lane clears', 640, 264, '#62c94e');
}
function drawHud() {
  const x = 944, w = 328;
  panel(x, 12, w, 696, 'rgba(22,10,18,.96)', '#c9973f');
  txt('EMBERFALL DUELS', x + w / 2, 38, 25, '#ffe9a8', 'center', true);
  txt('5 Rivals · 36 Unique Cards · 12 Relics', x + w / 2, 62, 14, '#ffb27a', 'center', true);
  txt('Campaign title screen — pick a rival below', x + w / 2, 80, 11, '#d8b98a', 'center');
  /* campaign minimap: 5 named rivals */
  txt('CAMPAIGN MAP', x + 16, 104, 12, '#f2c53d', 'left', true);
  RIVALS.forEach((r, i) => {
    const bx = x + 14 + i * 61, by = 116;
    const state = i < S.wins ? 'won' : i === S.rival ? 'now' : i < S.unlocked ? 'open' : 'locked';
    panel(bx, by, 56, 62, state === 'now' ? '#5a2410' : state === 'won' ? '#1e4a2a' : 'rgba(0,0,0,.4)', state === 'now' ? '#ffe95a' : r.hue);
    portrait(r, bx + 28, by + 24, 17, false);
    txt(String(i + 1), bx + 28, by + 50, 12, '#fff8e6', 'center', true);
    txt(state === 'won' ? '✓' : state === 'locked' ? '🔒' : state === 'now' ? '⚔' : '○', bx + 47, by + 12, 11, '#ffe9a8', 'center', true);
    HIT.push({ x: bx, y: by, w: 56, h: 62, action: 'rival', index: i });
  });
  txt(RIVALS[S.rival].name + ' — ' + RIVALS[S.rival].medal, x + w / 2, 192, 12.5, '#fff8e6', 'center', true);
  /* objective */
  panel(x + 14, 204, w - 28, 52, 'rgba(90,36,16,.55)', '#ff7a2f');
  txt('🎯 OBJECTIVE', x + 26, 218, 12, '#ffb27a', 'left', true);
  wrap(OBJECTIVES[S.rival], x + 26, 236, w - 52, 12, '#fff8e6', 15);
  /* score / life / mana block */
  panel(x + 14, 264, w - 28, 92, 'rgba(0,0,0,.38)', '#8a5a2b');
  txt('SCORE ' + S.score, x + 26, 282, 17, '#ffe95a', 'left', true);
  txt('Gold ' + S.gold + ' ✦   Wins ' + S.wins + '/5   Losses ' + S.losses, x + 26, 303, 12.5, '#ffd9a8', 'left');
  txt('You ♥ ' + Math.max(0, S.heroLife) + '/' + S.heroMax + '  ⛨' + S.heroShield + '      Rival ♥ ' + Math.max(0, S.foeLife) + '/' + S.foeMax + '  ⛨' + S.foeShield, x + 26, 324, 13, '#fff8e6', 'left', true);
  txt('Mana', x + 26, 344, 12, '#a8d8ff', 'left', true);
  for (let i = 0; i < S.maxMana; i++) gem(x + 72 + i * 20, 344, 9, i < S.mana ? '#2f6ad8' : '#333a4a', '◆');
  txt('Turn ' + S.turn, x + w - 26, 344, 13, '#ffd9a8', 'right', true);
  /* decks */
  txt('Decks:  you ' + S.deck.length + ' · discard ' + S.discard.length + '   |   rival ' + S.foeDeck.length + ' · discard ' + S.foeDiscard.length, x + 16, 372, 12, '#d8b98a', 'left');
  /* relics with counts */
  txt('RELICS — press Q / W / E', x + 16, 396, 12, '#f2c53d', 'left', true);
  for (let i = 0; i < 3; i++) {
    const ry = 408 + i * 46;
    panel(x + 14, ry, w - 28, 40, S.relics[i] > 0 ? 'rgba(122,84,16,.5)' : 'rgba(0,0,0,.45)', S.relics[i] > 0 ? '#f2c53d' : '#555');
    gem(x + 38, ry + 20, 14, ['#ff7a2f', '#9ab8d8', '#b06ee8'][i], RELIC_DEFS[i][1]);
    txt(RELIC_DEFS[i][0] + '  ×' + S.relics[i], x + 62, ry + 13, 14, '#fff8e6', 'left', true);
    txt(RELIC_DEFS[i][3], x + 62, ry + 29, 11, '#ffd9a8', 'left');
    HIT.push({ x: x + 14, y: ry, w: w - 28, h: 40, action: 'relic', index: i });
  }
  txt('+ 9 more relics unlock across the campaign', x + 16, 552, 11, '#d8b98a', 'left');
  /* faction legend */
  txt('FACTIONS', x + 16, 574, 12, '#f2c53d', 'left', true);
  Object.keys(FACTIONS).forEach((k, i) => {
    const f = FACTIONS[k], lx = x + 16 + i * 62;
    ctx.beginPath(); ctx.arc(lx + 12, 594, 11, 0, Math.PI * 2);
    ctx.fillStyle = f.color; ctx.fill(); ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 1.5; ctx.stroke();
    txt(f.suit, lx + 12, 595, 12, '#1a0d08', 'center', true);
    txt(f.name, lx + 12, 614, 10.5, '#fff8e6', 'center', true);
    txt(f.verb, lx + 12, 627, 9.5, '#d8b98a', 'center');
  });
  /* action log */
  panel(x + 14, 638, w - 28, 58, 'rgba(0,0,0,.45)', '#8a5a2b');
  txt('⚔ DUEL LOG', x + 26, 650, 11, '#f2c53d', 'left', true);
  S.log.slice(0, 3).forEach((m, i) => txt(m.slice(0, 46), x + 26, 666 + i * 14, 11, i ? '#cbb490' : '#fff8e6', 'left'));
}
function drawTitle() {
  drawTable(); drawHeroPlates(); drawHandsAndBoard(); drawHud();
  ctx.fillStyle = 'rgba(10,4,12,.62)'; ctx.fillRect(14, 12, 908, 696);
  panel(150, 86, 640, 548, 'rgba(26,12,22,.97)', '#f2c53d');
  txt('◆ ● ▲ ★ ✦', 470, 126, 22, '#ffb27a', 'center', true);
  txt('EMBERFALL', 470, 168, 58, '#ffe9a8', 'center', true);
  txt('D U E L S', 470, 214, 40, '#ff8a3d', 'center', true);
  txt('5 Rivals · 36 Unique Cards · 12 Relics · 4 Factions', 470, 252, 17, '#fff8e6', 'center', true);
  wrap('A tavern card-duel campaign. Spend mana, summon named creatures, burn, shield, stun and draw your way past five rivals — from Mira the Spark to Vael, Eclipse Sovereign.',
    470, 284, 540, 14.5, '#e8d5ae', 20, 'center');
  RIVALS.forEach((r, i) => {
    const bx = 196 + i * 112, by = 356;
    panel(bx, by, 104, 128, i < S.unlocked ? 'rgba(90,36,16,.65)' : 'rgba(0,0,0,.5)', r.hue);
    portrait(r, bx + 52, by + 40, 30, false);
    wrap(r.name, bx + 52, by + 84, 96, 11.5, '#fff8e6', 13, 'center');
    txt('♥ ' + r.life + (i < S.unlocked ? '' : '  🔒'), bx + 52, by + 114, 12, '#ffb27a', 'center', true);
    HIT.push({ x: bx, y: by, w: 104, h: 128, action: 'rival', index: i });
  });
  panel(330, 512, 280, 54, '#7a2408', '#ffe95a');
  txt('▶  START DUEL  (Enter)', 470, 540, 20, '#fff8e6', 'center', true);
  HIT.push({ x: 330, y: 512, w: 280, h: 54, action: 'start' });
  txt('Click a card → click a target · 1-7 select · Space end turn · Q/W/E relics · Esc menu', 470, 596, 13, '#d8b98a', 'center');
}
function drawEndOverlay(win) {
  ctx.fillStyle = win ? 'rgba(20,40,16,.45)' : 'rgba(30,8,34,.52)';
  ctx.fillRect(14, 12, 908, 696);
  const r = RIVALS[S.rival];
  panel(220, 150, 500, 400, 'rgba(26,12,22,.97)', win ? '#f2c53d' : '#b06ee8');
  txt(win ? '🏆 VICTORY!' : '☠ DEFEAT', 470, 206, 48, win ? '#ffe95a' : '#d8b8ff', 'center', true);
  txt(win ? 'You defeated ' + r.name : r.name + ' prevails this time', 470, 248, 19, '#fff8e6', 'center', true);
  portrait(r, 470, 322, 48, false);
  if (win) {
    txt('Medal earned: ' + r.medal, 470, 392, 16, '#ffb27a', 'center', true);
    txt('★★★  GHOST DUELIST rating  ★★★', 470, 418, 14, '#ffe9a8', 'center', true);
  } else {
    txt('Vael stands at ♥ ' + Math.max(0, S.foeLife) + ' — rematch with burn + relics', 470, 392, 15, '#e8d5ae', 'center');
    txt('Tip: Ember Flask ×3 cracks shield before the strike', 470, 418, 13, '#cbb490', 'center');
  }
  txt('Final score ' + S.score + '   ·   Gold ' + S.gold + ' ✦   ·   Turns ' + S.turn, 470, 448, 15, '#fff8e6', 'center', true);
  txt('Your life ♥ ' + Math.max(0, S.heroLife) + '/' + S.heroMax + '      Rival life ♥ ' + Math.max(0, S.foeLife) + '/' + S.foeMax, 470, 474, 14, '#ffd9a8', 'center');
  panel(300, 496, 340, 42, win ? '#1e5a18' : '#42146e', '#ffe95a');
  txt(win ? (S.rival >= 4 ? '👑 CAMPAIGN CHAMPION — Enter' : '▶ NEXT RIVAL (Enter)') : '↻ REMATCH (Enter)', 470, 518, 17, '#fff8e6', 'center', true);
  HIT.push({ x: 300, y: 496, w: 340, h: 42, action: 'next' });
}
function draw() {
  HIT = [];
  ctx.save();
  if (S.shake > 0) ctx.translate((rng() - 0.5) * S.shake, (rng() - 0.5) * S.shake);
  if (S.screen === 'title') { drawTitle(); ctx.restore(); drawFx(); return; }
  drawTable();
  drawHeroPlates();
  drawHandsAndBoard();
  drawAnnotations();
  drawHud();
  if (S.bannerT > 0 && S.banner) {
    ctx.globalAlpha = Math.min(1, S.bannerT);
    panel(250, 300, 440, 42, 'rgba(90,20,8,.94)', '#ffe95a');
    txt(S.banner, 470, 322, 20, '#fff8e6', 'center', true);
    ctx.globalAlpha = 1;
  }
  if (S.screen === 'win') drawEndOverlay(true);
  if (S.screen === 'loss') drawEndOverlay(false);
  ctx.restore();
  drawFx();
}
function drawFx() {
  for (const p of S.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of S.floaters) txt(f.text, f.x, f.y, 19, f.color, 'center', true);
}
