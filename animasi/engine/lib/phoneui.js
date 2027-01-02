// Gambar UI ponsel (chat, notifikasi, pemutar video) di canvas 2D. Ukuran logis 540x1080.
export const PW = 540, PH = 1080;
const F = 'Nunito';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function wrap(ctx, text, maxW) {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
export function avatar(ctx, x, y, r, a = {}) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = a.bg || '#9aa4b1'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  if (a.unknown) { ctx.fillStyle = '#e6e9ee'; ctx.beginPath(); ctx.arc(x, y - r * 0.15, r * 0.38, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y + r * 0.8, r * 0.7, r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (a.group) { ctx.fillStyle = '#fff'; ctx.font = `800 ${r * 0.8}px ${F}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(a.group, x, y + 2); }
  else {
    // wajah blocky mini
    ctx.fillStyle = a.skin || '#c98a52'; rr(ctx, x - r * 0.5, y - r * 0.45, r, r * 1.05, r * 0.2); ctx.fill();
    ctx.fillStyle = a.hair || '#2b2118';
    if (a.hijab) { ctx.beginPath(); ctx.arc(x, y - r * 0.05, r * 0.68, Math.PI, 0); ctx.lineTo(x + r * 0.68, y + r); ctx.lineTo(x + r * 0.5, y + r); ctx.lineTo(x + r * 0.5, y - r * 0.2); ctx.lineTo(x - r * 0.5, y - r * 0.2); ctx.lineTo(x - r * 0.5, y + r); ctx.lineTo(x - r * 0.68, y + r); ctx.fill(); }
    else { rr(ctx, x - r * 0.56, y - r * 0.62, r * 1.12, r * 0.36, r * 0.1); ctx.fill(); }
    ctx.fillStyle = '#2a1a12';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * r * 0.2, y + r * 0.05, r * 0.07, r * 0.1, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(x, y + r * 0.18, r * 0.14, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }
  ctx.restore();
}

export function statusBar(ctx, dark = false, time = '19.42') {
  ctx.fillStyle = dark ? '#fff' : '#111'; ctx.font = `700 26px ${F}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(time, 34, 34); ctx.textAlign = 'right'; ctx.fillText('4G  ▮▮▮  82%', PW - 30, 34);
}

// layar kunci + notifikasi
export function drawLock(ctx, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, o.bg1 || '#2b3a67'); g.addColorStop(1, o.bg2 || '#6a4c7d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH); statusBar(ctx, true, o.time);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `300 130px ${F}`; ctx.fillText(o.time || '19.42', PW / 2, 220);
  ctx.font = `600 28px ${F}`; ctx.fillText(o.date || 'Senin, 14 Juli', PW / 2, 300);
  let y = 380;
  for (const n of o.notifs || []) {
    const a = n.alpha ?? 1; if (a <= 0) continue; ctx.globalAlpha = a;
    const yy = y + (1 - a) * -40;
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; rr(ctx, 24, yy, PW - 48, 150, 28); ctx.fill();
    avatar(ctx, 80, yy + 75, 36, n.av || {});
    ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.font = `800 28px ${F}`; ctx.fillText(n.title, 136, yy + 50);
    ctx.font = `500 24px ${F}`; ctx.fillStyle = '#333';
    wrap(ctx, n.body, PW - 190).slice(0, 2).forEach((l, i) => ctx.fillText(l, 136, yy + 90 + i * 30));
    ctx.font = `600 20px ${F}`; ctx.fillStyle = '#777'; ctx.textAlign = 'right'; ctx.fillText(n.when || 'baru saja', PW - 48, yy + 40);
    ctx.globalAlpha = 1; y += 170;
  }
}

// banner notifikasi di atas layar apa pun (k = 0..1 masuk)
export function drawBanner(ctx, k, n) {
  if (k <= 0) return; const y = -170 + k * 200;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24;
  ctx.fillStyle = 'rgba(250,250,250,0.97)'; rr(ctx, 18, y, PW - 36, 150, 30); ctx.fill(); ctx.restore();
  avatar(ctx, 78, y + 75, 38, n.av || {});
  ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `800 27px ${F}`; ctx.fillText(n.title, 134, y + 48);
  ctx.font = `500 24px ${F}`; ctx.fillStyle = '#333'; wrap(ctx, n.body, PW - 180).slice(0, 2).forEach((l, i) => ctx.fillText(l, 134, y + 88 + i * 30));
}

// layar chat. msgs: {from, text, me, color, kind:'text'|'video'|'transfer'|'sys', alpha, time}
export function drawChat(ctx, o) {
  drawChat.jam = o.time;
  const dark = !!o.dark;
  ctx.fillStyle = dark ? '#0f1416' : '#ece5dd'; ctx.fillRect(0, 0, PW, PH);
  // pola latar halus
  ctx.globalAlpha = dark ? 0.06 : 0.07; ctx.fillStyle = dark ? '#fff' : '#8a7a66';
  for (let i = 0; i < 60; i++) { const x = (i * 97) % PW, y = (i * 173) % PH; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  // isi pesan (dari bawah ke atas)
  const top = 150, bottom = PH - 110;
  ctx.save(); ctx.beginPath(); ctx.rect(0, top, PW, bottom - top); ctx.clip();
  let y = bottom - 16 + (o.scroll || 0);
  const list = [...(o.messages || [])].reverse();
  for (const m of list) {
    const a = m.alpha ?? 1; if (a <= 0) continue;
    ctx.globalAlpha = a;
    const h = drawMsg(ctx, m, y, o.group, dark, (1 - a) * 30);
    y -= h + 14; ctx.globalAlpha = 1;
    if (y < top - 400) break;
  }
  ctx.restore();
  // header
  ctx.fillStyle = dark ? '#1f2c33' : (o.headerColor || '#0f6d5f'); ctx.fillRect(0, 0, PW, 150);
  statusBar(ctx, true, o.time);
  ctx.fillStyle = '#fff'; ctx.font = `700 34px ${F}`; ctx.textAlign = 'left'; ctx.fillText('‹', 18, 108);
  avatar(ctx, 82, 106, 32, o.av || {});
  ctx.font = `800 28px ${F}`; ctx.fillText(o.title || '', 128, 94);
  if (o.titleBlur) { ctx.save(); ctx.filter = 'blur(8px)'; ctx.fillText(o.titleBlur, 128, 94); ctx.restore(); }
  ctx.font = `500 20px ${F}`; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillText(o.subtitle || '', 128, 124);
  // input
  ctx.fillStyle = dark ? '#0f1416' : '#ece5dd'; ctx.fillRect(0, PH - 110, PW, 110);
  ctx.fillStyle = dark ? '#1f2c33' : '#fff';
  const txt = o.input || '';
  ctx.font = `500 24px ${F}`;
  const lines = txt ? wrap(ctx, txt, PW - 170) : [];
  const ih = Math.max(70, 26 + lines.length * 30);
  rr(ctx, 16, PH - 24 - ih, PW - 110, ih, 35); ctx.fill();
  ctx.fillStyle = txt ? (dark ? '#eee' : '#111') : '#999'; ctx.textAlign = 'left';
  if (lines.length) lines.slice(-8).forEach((l, i, arr) => ctx.fillText(l + (i === arr.length - 1 && o.caret ? '|' : ''), 40, PH - 24 - ih + 36 + i * 30));
  else ctx.fillText('Ketik pesan', 40, PH - 24 - 35);
  ctx.fillStyle = '#18a37f'; ctx.beginPath(); ctx.arc(PW - 52, PH - 60, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `800 30px ${F}`; ctx.textAlign = 'center'; ctx.fillText(txt ? '➤' : '🎤', PW - 52, PH - 58);
  if (o.unread) { ctx.fillStyle = '#25d366'; rr(ctx, PW - 120, 80, 96, 46, 23); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `800 26px ${F}`; ctx.fillText(o.unread, PW - 72, 104); }
}

function drawMsg(ctx, m, yBottom, group, dark, dy) {
  ctx.textBaseline = 'alphabetic';
  if (m.kind === 'sys') {
    ctx.font = `700 20px ${F}`; const w = ctx.measureText(m.text).width + 36;
    ctx.fillStyle = dark ? '#1f2c33' : '#d8eef9'; rr(ctx, PW / 2 - w / 2, yBottom - 40 + dy, w, 40, 14); ctx.fill();
    ctx.fillStyle = dark ? '#ccc' : '#45606e'; ctx.textAlign = 'center'; ctx.fillText(m.text, PW / 2, yBottom - 13 + dy); return 40;
  }
  if (m.kind === 'stiker') { // stiker wajah tertawa (digambar, tanpa emoji font)
    const r = 78, x = m.me ? PW - 40 - r : 40 + r, y = yBottom - r - 6 + dy;
    ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#e0a400'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#5a3a10'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 42, y - 18); ctx.lineTo(x + s * 18, y - 30); ctx.lineTo(x + s * 42, y - 38); ctx.stroke(); }
    ctx.fillStyle = '#5a2a10'; ctx.beginPath(); ctx.moveTo(x - 44, y + 4); ctx.quadraticCurveTo(x, y + 80, x + 44, y + 4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e8777a'; ctx.beginPath(); ctx.ellipse(x, y + 36, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5cc8ff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 66, y - 4, 12, 22, s * 0.4, 0, Math.PI * 2); ctx.fill(); }
    return r * 2 + 12;
  }
  const maxW = 360; ctx.font = `500 25px ${F}`;
  let lines = m.kind === 'text' || !m.kind ? wrap(ctx, m.text, maxW - 36) : [];
  let w = Math.max(160, ...lines.map(l => ctx.measureText(l).width + 40));
  let h = 30 + lines.length * 32 + 26;
  const showName = group && !m.me;
  if (showName) h += 28;
  if (m.kind === 'video') { w = 330; h = 260 + (showName ? 28 : 0); }
  if (m.kind === 'transfer') { w = 330; h = 170 + (showName ? 28 : 0); }
  if (m.kind === 'foto') { w = 330; h = 300 + (m.text ? 34 : 0) + (showName ? 28 : 0); }
  if (m.kind === 'vn') { w = 340; h = 96 + (showName ? 28 : 0); }
  if (m.kind === 'foto' && (m.img === 'kucing' || m.img === 'jempol')) { w = 230; h = 220 + (showName ? 28 : 0); }
  const x = m.me ? PW - 20 - w : 20, y = yBottom - h + dy;
  ctx.fillStyle = m.me ? (dark ? '#005c4b' : '#d9fdd3') : (dark ? '#1f2c33' : '#fff'); rr(ctx, x, y, w, h, 18); ctx.fill();
  let cy = y + 12;
  if (showName) { ctx.fillStyle = m.color || '#d35400'; ctx.font = `800 21px ${F}`; ctx.textAlign = 'left'; ctx.fillText(m.from, x + 18, cy + 20); cy += 28; }
  ctx.fillStyle = dark ? '#e9edef' : '#111'; ctx.font = `500 25px ${F}`; ctx.textAlign = 'left';
  if (m.kind === 'video') {
    const g = ctx.createLinearGradient(0, cy, 0, cy + 200); g.addColorStop(0, '#6b7a80'); g.addColorStop(1, '#3a4448');
    ctx.fillStyle = g; rr(ctx, x + 10, cy + 4, w - 20, 200, 12); ctx.fill();
    // siluet tangga
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 5; i++) ctx.fillRect(x + 30 + i * 30, cy + 180 - i * 22, 140, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(x + w / 2, cy + 104, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + w / 2 - 12, cy + 84); ctx.lineTo(x + w / 2 + 20, cy + 104); ctx.lineTo(x + w / 2 - 12, cy + 124); ctx.fill();
    ctx.font = `700 20px ${F}`; ctx.fillText('▶ ' + (m.dur || '0:17') + '   🔇', x + 24, cy + 190);
    if (m.text) { ctx.font = `500 23px ${F}`; ctx.fillStyle = dark ? '#e9edef' : '#111'; ctx.fillText(m.text, x + 18, cy + 236); }
  } else if (m.kind === 'vn') { // pesan suara: tombol putar + gelombang + durasi
    const cyy = cy + 34; ctx.fillStyle = m.me ? '#1f8f6a' : '#54656f'; ctx.beginPath(); ctx.moveTo(x + 26, cyy - 16); ctx.lineTo(x + 26, cyy + 16); ctx.lineTo(x + 52, cyy); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 24; i++) { const hh = 6 + Math.abs(Math.sin(i * 1.7) * 22) * (0.5 + 0.5 * Math.abs(Math.cos(i * 0.6))); ctx.fillStyle = i < 3 ? '#34b7f1' : (m.me ? '#7fbfa8' : '#9aa7ae'); ctx.fillRect(x + 70 + i * 9, cyy - hh / 2, 5, hh); }
    ctx.fillStyle = dark ? '#aab' : '#667781'; ctx.font = `600 20px ${F}`; ctx.textAlign = 'left'; ctx.fillText(m.dur || '0:23', x + 70, cyy + 40);
    ctx.fillStyle = m.me ? '#1f8f6a' : '#54656f'; ctx.beginPath(); ctx.arc(x + w - 34, cyy, 22, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `800 22px ${F}`; ctx.textAlign = 'center'; ctx.fillText('🎤', x + w - 34, cyy + 8);
  } else if (m.kind === 'foto' && m.img === 'kamera') { // status: kamera lama dijual
    const ix = x + 10, iy = cy + 4, iw = w - 20, ihh = 250; ctx.fillStyle = '#e9dcc6'; rr(ctx, ix, iy, iw, ihh, 12); ctx.fill();
    ctx.fillStyle = '#1d1d1f'; rr(ctx, ix + iw / 2 - 95, iy + 70, 190, 120, 18); ctx.fill(); rr(ctx, ix + iw / 2 - 20, iy + 50, 70, 30, 6); ctx.fill();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(ix + iw / 2, iy + 130, 48, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#4a6a8a'; ctx.beginPath(); ctx.arc(ix + iw / 2, iy + 130, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c0392b'; ctx.fillRect(ix + iw / 2 - 95, iy + 90, 14, 12); ctx.fillStyle = '#fff'; rr(ctx, ix + 14, iy + 14, 130, 34, 8); ctx.fill(); ctx.fillStyle = '#c0392b'; ctx.font = `800 20px ${F}`; ctx.textAlign = 'left'; ctx.fillText('DIJUAL', ix + 40, iy + 38);
    if (m.text) { ctx.fillStyle = dark ? '#e9edef' : '#111'; ctx.font = `500 23px ${F}`; ctx.fillText(m.text, x + 18, iy + ihh + 30); }
  } else if (m.kind === 'foto' && m.img === 'jempol') { // stiker jempol kuning
    const cx = x + w / 2, cyy = cy + 104; ctx.fillStyle = '#f7c948'; rr(ctx, cx - 40, cyy - 20, 95, 95, 20); ctx.fill(); rr(ctx, cx - 25, cyy - 95, 40, 90, 18); ctx.fill();
    ctx.fillStyle = '#e0a82e'; for (let i = 0; i < 3; i++) ctx.fillRect(cx + 5, cyy + 4 + i * 22, 46, 4); ctx.fillStyle = '#4a7fc1'; rr(ctx, cx - 80, cyy - 25, 40, 105, 10); ctx.fill();
  } else if (m.kind === 'foto' && m.img === 'kucing') { // stiker kucing
    const cx = x + w / 2, cyy = cy + 104; ctx.fillStyle = '#f3a648'; ctx.beginPath(); ctx.arc(cx, cyy, 70, 0, Math.PI * 2); ctx.fill();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sd * 62, cyy - 30); ctx.lineTo(cx + sd * 52, cyy - 96); ctx.lineTo(cx + sd * 14, cyy - 62); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#2b2118'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sd * 24, cyy - 8, 8, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx - 9, cyy + 14, 9, 0, Math.PI); ctx.arc(cx + 9, cyy + 14, 9, 0, Math.PI); ctx.stroke();
    ctx.lineWidth = 3; for (const sd of [-1, 1]) for (const dy of [-6, 6]) { ctx.beginPath(); ctx.moveTo(cx + sd * 34, cyy + 12 + dy); ctx.lineTo(cx + sd * 78, cyy + 8 + dy * 2); ctx.stroke(); }
  } else if (m.kind === 'foto') { // foto terkirim: gambar sederhana (cincin / buku tugas) + keterangan
    const ix = x + 10, iy = cy + 4, iw = w - 20, ihh = 250;
    ctx.save(); rr(ctx, ix, iy, iw, ihh, 12); ctx.clip();
    if (m.img === 'taman' || m.img === 'berempat' || m.img === 'kafe') { // foto di taman: bertiga (tanpa Aldo) / berempat (Aldo di sebelah Stefan)
      const g = ctx.createLinearGradient(0, iy, 0, iy + ihh); g.addColorStop(0, m.img === 'kafe' ? '#6b4a34' : '#f6c07a'); g.addColorStop(1, m.img === 'kafe' ? '#c58a52' : '#8cc26a'); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ihh);
      if (m.img === 'kafe') { ctx.fillStyle = '#ffd98a'; for (const lx of [ix + 60, ix + iw / 2, ix + iw - 60]) { ctx.beginPath(); ctx.arc(lx, iy + 30, 12, 0, Math.PI * 2); ctx.fill(); } }
      ctx.fillStyle = '#5e9a4a'; if (m.img !== 'kafe') for (const tx of [ix + 30, ix + iw - 40]) { ctx.beginPath(); ctx.arc(tx, iy + 80, 42, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#6b4a2a'; ctx.fillRect(tx - 6, iy + 110, 12, 60); ctx.fillStyle = '#5e9a4a'; }
      const org = (m.img === 'berempat' || m.img === 'kafe') ? [['#d9822b', '#e0b07e', '#5a3a22'], ['#2f4b7c', '#c98a52', '#241a14'], ['#1f7a7a', '#a8703f', '#1c1410'], ['#2c3e66', '#d29a62', '#4a3020']] : [['#d9822b', '#e0b07e', '#5a3a22'], ['#1f7a7a', '#a8703f', '#1c1410'], ['#2c3e66', '#d29a62', '#4a3020']];
      org.forEach(([baju, kulit, rambut], k) => { const cx = ix + iw / 2 + (k - (org.length - 1) / 2) * (org.length > 3 ? 72 : 85);
        ctx.fillStyle = baju; rr(ctx, cx - 34, iy + 150, 68, 100, 14); ctx.fill(); ctx.fillStyle = kulit; rr(ctx, cx - 30, iy + 92, 60, 58, 12); ctx.fill(); ctx.fillStyle = rambut; rr(ctx, cx - 32, iy + 84, 64, 22, 8); ctx.fill();
        ctx.fillStyle = '#222'; ctx.fillRect(cx - 14, iy + 118, 6, 6); ctx.fillRect(cx + 8, iy + 118, 6, 6); ctx.strokeStyle = '#7a3a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, iy + 130, 9, 0.2, Math.PI - 0.2); ctx.stroke(); });
      if (m.img === 'kafe') { ctx.fillStyle = '#8a5a36'; ctx.fillRect(ix, iy + 205, iw, 45); ctx.fillStyle = '#fff'; for (const cx2 of [ix + 70, ix + 150, ix + iw - 150, ix + iw - 70]) { rr(ctx, cx2 - 14, iy + 180, 28, 32, 5); ctx.fill(); } ctx.fillStyle = '#7a4a2a'; for (const cx2 of [ix + 70, ix + 150, ix + iw - 150, ix + iw - 70]) ctx.fillRect(cx2 - 11, iy + 184, 22, 7); ctx.fillStyle = '#fff'; }
    } else if (m.img === 'cincin') {
      const g = ctx.createRadialGradient(ix + iw / 2, iy + 120, 20, ix + iw / 2, iy + 120, 200); g.addColorStop(0, '#fff6ea'); g.addColorStop(1, '#e7c9a8');
      ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ihh);
      ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(ix + iw / 2, iy + 150, 70, 52, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(ix + iw / 2, iy + 146, 70, 52, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
      ctx.fillStyle = '#bfe9ff'; ctx.beginPath(); ctx.moveTo(ix + iw / 2, iy + 120); ctx.lineTo(ix + iw / 2 - 26, iy + 92); ctx.lineTo(ix + iw / 2 - 14, iy + 70); ctx.lineTo(ix + iw / 2 + 14, iy + 70); ctx.lineTo(ix + iw / 2 + 26, iy + 92); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6aa9c9'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(ix + iw / 2 - 8, iy + 76, 6, 10);
    } else {
      ctx.fillStyle = '#c9b08a'; ctx.fillRect(ix, iy, iw, ihh); ctx.save(); ctx.translate(ix + iw / 2, iy + ihh / 2); ctx.rotate(-0.08);
      ctx.fillStyle = '#fdfdf8'; ctx.fillRect(-120, -105, 240, 210); ctx.strokeStyle = '#9fc3e6'; ctx.lineWidth = 2;
      for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(-110, -78 + k * 21); ctx.lineTo(110, -78 + k * 21); ctx.stroke(); }
      ctx.fillStyle = '#2b2b5a'; ctx.font = `700 17px ${F}`; ctx.textAlign = 'left';
      ['TUGAS MATEMATIKA', '1. 2x + 5 = 17', '2. x² − 9 = 0', '3. log 100 = ...', '4. ...'].forEach((l, k) => ctx.fillText(l, -104, -82 + k * 21));
      ctx.restore(); ctx.textAlign = 'left';
    }
    ctx.restore();
    if (m.text) { ctx.font = `700 24px ${F}`; ctx.fillStyle = dark ? '#e9edef' : '#111'; ctx.fillText(m.text, x + 18, cy + 284); }
  } else if (m.kind === 'transfer') {
    ctx.fillStyle = '#e8f6ef'; rr(ctx, x + 10, cy + 4, w - 20, 110, 12); ctx.fill();
    ctx.fillStyle = '#0d8a5f'; ctx.font = `800 22px ${F}`; ctx.fillText('TRANSFER BERHASIL ✓', x + 28, cy + 40);
    ctx.fillStyle = '#111'; ctx.font = `800 34px ${F}`; ctx.fillText(m.amount || 'Rp300.000', x + 28, cy + 90);
  } else lines.forEach((l, i) => ctx.fillText(l, x + 18, cy + 30 + i * 32));
  ctx.font = `500 17px ${F}`; ctx.fillStyle = dark ? '#8696a0' : '#777'; ctx.textAlign = 'right'; ctx.fillText((m.time || drawChat.jam || '19.40') + (m.me ? ' ✓✓' : ''), x + w - 14, y + h - 10);
  return h;
}

// pemutar video layar penuh di ponsel (tanpa isi gambar; isi gambar dari 3D)
export function drawPlayerChrome(ctx, o) {
  const { cur = 0, dur = 17, muted = true, w = PW, h = PH, paused = false } = o;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const g = ctx.createLinearGradient(0, h - 200, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = g; ctx.fillRect(0, h - 200, w, 200);
  const bx = 36, bw = w - 72, by = h - 70;
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, bx, by, bw, 8, 4); ctx.fill();
  if (o.highlight) { ctx.fillStyle = 'rgba(255,80,80,0.9)'; rr(ctx, bx + bw * o.highlight[0] / dur, by - 3, bw * (o.highlight[1] - o.highlight[0]) / dur, 14, 4); ctx.fill(); }
  ctx.fillStyle = '#fff'; rr(ctx, bx, by, bw * Math.min(1, cur / dur), 8, 4); ctx.fill();
  ctx.beginPath(); ctx.arc(bx + bw * Math.min(1, cur / dur), by + 4, 13, 0, Math.PI * 2); ctx.fill();
  ctx.font = `700 ${Math.round(w / 20)}px ${F}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(`${fmt(cur)} / ${fmt(dur)}`, bx, by - 22);
  ctx.textAlign = 'right'; ctx.fillText(muted ? '🔇' : '🔊', bx + bw, by - 22);
  if (paused) {
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 60, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(w / 2 - 18, h / 2 - 30); ctx.lineTo(w / 2 + 32, h / 2); ctx.lineTo(w / 2 - 18, h / 2 + 30); ctx.fill();
  }
}
