// Layar media sosial di HP (seri "Satu Tangkapan Layar"): story, akun menfess, profil kosong,
// story hitam permintaan maaf, unggahan video baru + komentar & "sedang mengetik...".
// Kanvas 540x1080. ph = { jenis, judul, pesan[], jam }.
import { avatar, statusBar } from './phoneui.js';

const AV = {
  febri: { skin: '#b07a4a', hair: '#1c1410', bg: '#27ae60' }, gabriel: { skin: '#c4895a', hair: '#5a3a22', bg: '#1f3a6b' }, aldos: { skin: '#c68e5a', hair: '#1c1410', bg: '#8e44ad' },
  aldo: { skin: '#c68e5a', hair: '#1c1410', bg: '#2d7dd2' }, gelly: { skin: '#b07a4a', hair: '#2a1d16', bg: '#27ae60' }, stefan: { skin: '#e8c39e', hair: '#6b4426', bg: '#e67e22' },
  nava: { skin: '#8d5a34', hair: '#1a1410', bg: '#16a085' }, dika: { skin: '#c4895a', hair: '#3b2a1f', bg: '#a0522d' }, hissari: { skin: '#d8a06c', hair: '#3a2416', bg: '#c06c84' }, elisabeth: { skin: '#f0cfa8', hair: '#c9a06b', bg: '#f67280' },
  nikita: { skin: '#d8a06c', hair: '#5a3a22', bg: '#e06666' },
  kharan: { skin: '#d8a874', hair: '#2a1c12', bg: '#b5651d' },
  justin: { skin: '#c4895a', hair: '#1f1712', bg: '#2d7dd2' },
  sisil: { skin: '#d8a06c', hair: '#8a5a3a', bg: '#ffb07c' },
  naura: { skin: '#b98050', hair: '#2a1d16', bg: '#6fa8dc' },
};
const avOf = (n, i = 0) => AV[(n || '').toLowerCase().replace(/[^a-z]/g, '')] || { skin: ['#c98a52', '#e0b07e', '#b97a45', '#a8703f'][i % 4], hair: '#2a2018', bg: ['#9b59b6', '#16a085', '#e67e22', '#34495e'][i % 4] };
const clamp = (x) => Math.max(0, Math.min(1, x));

function note(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, s * 0.55, s * 0.4, -0.4, 0, Math.PI * 2); c.fill(); c.fillRect(x + s * 0.42, y - s * 1.6, s * 0.14, s * 1.6); c.fillRect(x + s * 0.42, y - s * 1.6, s * 0.6, s * 0.18); }

// cuplikan video: Nikita bernyanyi sambil memetik ukulele di kamarnya, kucing tidur di kasur
export function videoNikita(c, x, y, w, h, lt, o = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f6dfbf'); g.addColorStop(1, '#e9c79c'); c.fillStyle = g; c.fillRect(x, y, w, h);
  const u = w / 540;
  // lampu tumblr
  c.strokeStyle = '#7a6a55'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(x, y + h * 0.12); c.quadraticCurveTo(x + w / 2, y + h * 0.22, x + w, y + h * 0.1); c.stroke();
  for (let i = 0; i < 9; i++) { const px = x + w * (i + 0.5) / 9, py = y + h * (0.12 + 0.09 * Math.sin(Math.PI * (i + 0.5) / 9)); c.fillStyle = (i + Math.floor(lt * 3)) % 3 ? '#ffe27a' : '#fff6c8'; c.beginPath(); c.arc(px, py, 7 * u, 0, Math.PI * 2); c.fill(); }
  // poster & jendela
  c.fillStyle = '#9fc6e8'; c.fillRect(x + w * 0.06, y + h * 0.24, w * 0.22, h * 0.2); c.strokeStyle = '#fff'; c.lineWidth = 6 * u; c.strokeRect(x + w * 0.06, y + h * 0.24, w * 0.22, h * 0.2);
  c.fillStyle = '#c06c84'; c.fillRect(x + w * 0.76, y + h * 0.26, w * 0.16, h * 0.15);
  // kasur di belakang
  c.fillStyle = '#f4f1ea'; c.fillRect(x + w * 0.5, y + h * 0.62, w * 0.5, h * 0.14); c.fillStyle = '#4a76b8'; c.fillRect(x + w * 0.5, y + h * 0.7, w * 0.5, h * 0.3);
  if (o.kucing !== false) { // kucing oranye tidur melingkar
    const cx = x + w * 0.83, cy = y + h * 0.61, r = 46 * u, br = 1 + Math.sin(lt * 2) * 0.03;
    c.fillStyle = '#e8913a'; c.beginPath(); c.ellipse(cx, cy, r * 1.25 * br, r * 0.62 * br, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx - r * 1.05, cy - r * 0.05, r * 0.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(cx - r * 1.45, cy - r * 0.25); c.lineTo(cx - r * 1.35, cy - r * 0.75); c.lineTo(cx - r * 1.1, cy - r * 0.45); c.fill();
    c.beginPath(); c.moveTo(cx - r * 0.95, cy - r * 0.45); c.lineTo(cx - r * 0.75, cy - r * 0.85); c.lineTo(cx - r * 0.65, cy - r * 0.35); c.fill();
    c.strokeStyle = '#c46f22'; c.lineWidth = 4 * u; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(cx - r * 0.2 + i * r * 0.4, cy - r * 0.55); c.lineTo(cx - r * 0.1 + i * r * 0.4, cy - r * 0.2); c.stroke(); }
    c.strokeStyle = '#5a3a1a'; c.lineWidth = 3 * u; c.beginPath(); c.arc(cx - r * 1.18, cy - r * 0.02, r * 0.1, 0.2, Math.PI - 0.2); c.stroke(); c.beginPath(); c.arc(cx - r * 0.9, cy - r * 0.02, r * 0.1, 0.2, Math.PI - 0.2); c.stroke();
    c.fillStyle = '#e8913a'; c.beginPath(); c.ellipse(cx + r * 1.2, cy + r * 0.35, r * 0.6, r * 0.16, -0.3, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.font = `800 ${Math.round(26 * u)}px Nunito`; c.textAlign = 'center'; c.fillText('z', cx - r * 0.6, cy - r * (1.1 + (lt % 1.5) * 0.4)); c.textAlign = 'left';
  }
  // Nikita
  const nx = x + w * 0.4, ny = y + h * 0.5, s = u * 1.0, sw = Math.sin(lt * 2.4) * 4 * u;
  c.fillStyle = '#e06666'; c.beginPath(); c.roundRect(nx - 110 * s, ny + 40 * s, 220 * s, 360 * s, 50 * s); c.fill();
  c.fillStyle = '#d8a06c'; c.beginPath(); c.roundRect(nx - 30 * s, ny + 10 * s, 60 * s, 50 * s, 10 * s); c.fill();
  c.save(); c.translate(nx + sw, ny - 60 * s); c.rotate(Math.sin(lt * 2.4) * 0.05);
  c.fillStyle = '#5a3a22'; c.beginPath(); c.ellipse(95 * s, -10 * s, 34 * s, 70 * s, 0.5, 0, Math.PI * 2); c.fill(); // kuncir
  c.fillStyle = '#d8a06c'; c.beginPath(); c.roundRect(-85 * s, -95 * s, 170 * s, 180 * s, 40 * s); c.fill();
  c.fillStyle = '#5a3a22'; c.beginPath(); c.roundRect(-92 * s, -110 * s, 184 * s, 75 * s, [40 * s, 40 * s, 10 * s, 10 * s]); c.fill(); c.fillRect(-92 * s, -60 * s, 26 * s, 70 * s); c.fillRect(66 * s, -60 * s, 26 * s, 70 * s);
  c.strokeStyle = '#3a2416'; c.lineWidth = 6 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(-35 * s, 0, 14 * s, Math.PI + 0.3, -0.3); c.stroke(); c.beginPath(); c.arc(35 * s, 0, 14 * s, Math.PI + 0.3, -0.3); c.stroke();
  c.fillStyle = 'rgba(230,120,120,0.45)'; c.beginPath(); c.arc(-55 * s, 25 * s, 14 * s, 0, Math.PI * 2); c.arc(55 * s, 25 * s, 14 * s, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#7a2e2e'; const mo = (o.diam ? 4 : 10 + Math.abs(Math.sin(lt * 6)) * 12) * s; c.beginPath(); c.ellipse(0, 45 * s, 14 * s, mo, 0, 0, Math.PI * 2); c.fill();
  c.restore();
  // ukulele
  c.save(); c.translate(nx - 10 * s, ny + 190 * s); c.rotate(-0.45);
  c.fillStyle = '#6b3d1e'; c.fillRect(-250 * s, -14 * s, 200 * s, 28 * s); c.fillRect(-285 * s, -20 * s, 40 * s, 40 * s);
  c.fillStyle = '#c98a4b'; c.beginPath(); c.ellipse(-20 * s, 0, 62 * s, 52 * s, 0, 0, Math.PI * 2); c.ellipse(60 * s, 0, 78 * s, 64 * s, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3a2210'; c.beginPath(); c.arc(10 * s, 0, 20 * s, 0, Math.PI * 2); c.fill(); c.fillRect(95 * s, -22 * s, 12 * s, 44 * s);
  c.strokeStyle = '#eee'; c.lineWidth = 1.5 * s; for (let i = -1.5; i <= 1.5; i++) { c.beginPath(); c.moveTo(-270 * s, i * 7 * s); c.lineTo(100 * s, i * 7 * s); c.stroke(); }
  c.restore();
  c.fillStyle = '#d8a06c'; c.beginPath(); c.arc(nx - 175 * s, ny + 255 * s, 26 * s, 0, Math.PI * 2); c.fill(); // tangan kiri di leher ukulele
  c.beginPath(); c.arc(nx + 20 * s, ny + 175 * s + Math.sin(lt * 14) * 12 * s, 28 * s, 0, Math.PI * 2); c.fill(); // tangan kanan memetik
  if (!o.diam) for (let i = 0; i < 3; i++) { const q = (lt * 0.6 + i / 3) % 1; c.globalAlpha = 1 - q; note(c, nx + 140 * s + i * 30 * s, ny - 60 * s - q * 200 * s, 20 * s, ['#c0392b', '#2d7dd2', '#8e44ad'][i]); c.globalAlpha = 1; }
  c.restore();
}

function stickerText(c, text, cx, cy, size, maxW) {
  c.font = `900 ${size}px Nunito`; c.textAlign = 'center';
  const tw = Math.min(maxW, c.measureText(text).width);
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(cx - tw / 2 - 18, cy - size * 1.0, tw + 36, size * 1.4, 14); c.fill();
  c.fillStyle = '#111'; c.fillText(text, cx, cy, maxW); c.textAlign = 'left';
}

function wrapLines(c, text, maxW) { const out = []; let line = ''; for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }

function heart(c, x, y, s, fill) { c.beginPath(); c.moveTo(x, y + s * 0.35); c.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.35); if (fill) { c.fillStyle = fill; c.fill(); } else { c.lineWidth = 4; c.strokeStyle = '#111'; c.stroke(); } }

function igHeader(c, nama, sub, av, dark) {
  c.fillStyle = dark ? '#000' : '#fff'; c.fillRect(0, 0, 540, 200); statusBar(c, dark, undefined);
  avatar(c, 52, 150, 28, av); c.fillStyle = dark ? '#fff' : '#111'; c.font = '800 25px Nunito'; c.textAlign = 'left'; c.fillText(nama, 94, 146);
  if (sub) { c.fillStyle = '#8e8e8e'; c.font = '500 19px Nunito'; c.fillText(sub, 94, 172); }
  c.fillStyle = dark ? '#fff' : '#111'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(500, 136 + i * 11, 3.5, 0, Math.PI * 2); c.fill(); }
}

function comments(c, list, y0, lt, dur, opt = {}) {
  let y = y0;
  list.forEach((m, i) => {
    const raw = m.trim(); if (!raw) return;
    if (raw.startsWith('~')) { // indikator mengetik
      const k = clamp((lt - dur * 0.3) / 0.4); if (k <= 0) return;
      c.globalAlpha = k; avatar(c, 70, y + 4, 18, avOf(raw.slice(1).split(' ')[0])); c.fillStyle = '#8e8e8e'; c.font = 'italic 600 22px Nunito';
      c.fillText(raw.slice(1).trim() + '.'.repeat(1 + (Math.floor(lt * 3) % 3)), 100, y + 12); c.globalAlpha = 1; y += 60; return;
    }
    const typed = raw.startsWith('>'); const body = typed ? raw.slice(1) : raw;
    const [who, ...rest] = body.split(':'); const txt0 = rest.join(':').trim();
    const k = opt.semua ? 1 : clamp((lt - (i / Math.max(1, list.length)) * dur * 0.6) / 0.25); if (k <= 0) return;
    const [pre, post] = txt0.includes('^') ? txt0.split('^') : ['', txt0]; // teks sebelum ^ sudah terketik dari shot sebelumnya
    const txt = typed ? pre + post.slice(0, Math.round(post.length * clamp(lt / Math.max(0.6, dur * 0.75)))) + ((Math.floor(lt * 2.5) % 2) ? '|' : '') : pre + post;
    c.globalAlpha = k; avatar(c, 46, y + 4, 22, avOf(who, i));
    c.font = '800 21px Nunito'; c.fillStyle = '#111'; c.fillText(who.trim(), 80, y - 4);
    c.font = '500 22px Nunito'; const ls = wrapLines(c, txt, 420); ls.forEach((l, j) => c.fillText(l, 80, y + 24 + j * 27));
    c.globalAlpha = 1; y += 44 + ls.length * 27;
  });
  return y;
}

export function drawIG(c, ph, lt, dur) {
  if (['transfer', 'pengingat', 'unggah', 'storyLagu', 'penonton', 'kunci', 'kalkulator', 'transaksi', 'riwayat', 'kamera', 'galeri', 'fotoKirim', 'akun', 'akunDaftar'].includes(ph.jenis)) return drawIG2(c, ph, lt, dur);
  const jepret = (ph.pesan || []).includes('#jepret'), kirim = (ph.pesan || []).includes('#kirim'); const P = (ph.pesan || []).filter(m => !/^#(jepret|kirim)$/.test(m));
  if (ph.jenis === 'storyIbu') { // SEBENTAR | BU: story Hari Ibu — foto Ibu di depan toko (celemek) + tulisan; 'Draf' = layar edit, selain itu = unggah
    const draf = /draf/i.test(ph.judul || ''); c.fillStyle = '#000'; c.fillRect(0, 0, 540, 1080);
    c.save(); c.beginPath(); c.rect(0, 90, 540, 900); c.clip(); c.fillStyle = '#f0dfc0'; c.fillRect(0, 90, 540, 900);
    for (let r = 0; r < 3; r++) { c.fillStyle = '#9c6b45'; c.fillRect(20, 330 + r * 120, 500, 10); for (let i = 0; i < 9; i++) { c.fillStyle = ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#e67e22', '#9b59b6'][(i + r) % 6]; c.fillRect(30 + i * 55, 280 + r * 120, 42, 50); } }
    c.fillStyle = '#c0392b'; c.fillRect(40, 140, 460, 90); c.fillStyle = '#fff'; c.font = '800 34px Oswald, Nunito'; c.textAlign = 'center'; c.fillText('TOKO SEMBAKO BAROKAH', 270, 198);
    const ix = P[1] === 'berdua' ? 85 : 0; c.translate(ix, 0); c.fillStyle = '#4f8a7a'; c.beginPath(); c.roundRect(130, 700, 280, 330, 60); c.fill(); c.fillStyle = '#f3e2c2'; c.beginPath(); c.roundRect(185, 740, 170, 300, 24); c.fill();
    c.fillStyle = '#2e211a'; c.beginPath(); c.roundRect(165, 470, 210, 250, 40); c.fill(); avatar(c, 270, 580, 115, { skin: '#c48550', hair: '#2e211a', bg: '#f0dfc0' });
    c.strokeStyle = '#2a1a12'; c.lineWidth = 7; c.beginPath(); c.arc(270, 600, 26, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.translate(-ix, 0);
    if (P[1] === 'berdua') { c.translate(-95, 0); c.fillStyle = '#f4f4f4'; c.beginPath(); c.roundRect(-30, 730, 230, 300, 50); c.fill(); avatar(c, 85, 625, 95, { ...AV.aldo, bg: '#f0dfc0' }); c.translate(95, 0); }
    if (P[1] === 'senja') senja(c, 0, 90, 540, 900, lt); c.restore();
    statusBar(c, true, ph.jam || (draf ? '10.12' : '16.05')); c.textAlign = 'left';
    avatar(c, 46, 140, 22, AV.aldo); c.fillStyle = '#fff'; c.font = '800 22px Nunito'; c.fillText(draf ? 'Story baru' : 'aldo.p', 78, 148);
    const teks = P[0] || ''; if (draf) { const gx = 270 - 70 * (1 - clamp(lt / Math.max(0.8, dur * 0.7))); stickerText(c, teks, gx, 900, 30, 440);
      c.fillStyle = '#fff'; c.font = '800 30px Nunito'; c.textAlign = 'center'; ['Aa', '♪', '☺'].forEach((g, i) => c.fillText(g, 490, 230 + i * 60));
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.setLineDash([8, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(270, 100); c.lineTo(270, 980); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(330, 1000, 190, 60, 30); c.fill(); c.fillStyle = '#111'; c.font = '800 24px Nunito'; c.fillText('Bagikan  ›', 425, 1039); }
    else { stickerText(c, teks, 270, 880, 30, 470); const k = clamp((lt - dur * 0.55) / 0.25); c.fillStyle = k > 0 ? '#2ecc71' : '#fff'; c.beginPath(); c.roundRect(90, 1000, 360, 62, 31); c.fill();
      c.fillStyle = k > 0 ? '#fff' : '#111'; c.font = '800 24px Nunito'; c.textAlign = 'center'; c.fillText(k > 0.5 ? 'Terunggah ✓' : 'Bagikan ke Story', 270, 1040); }
    c.textAlign = 'left'; return;
  }
  if (ph.jenis === 'story') { // story Nikita (+ tulisan tambahan Kharan, diketik)
    c.fillStyle = '#000'; c.fillRect(0, 0, 540, 1080); videoNikita(c, 0, 90, 540, 900, lt);
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(16, 100, 508, 5); c.fillStyle = '#fff'; c.fillRect(16, 100, 508 * clamp(0.35 + lt / 15), 5);
    avatar(c, 46, 140, 22, AV.nikita); c.fillStyle = '#fff'; c.font = '800 22px Nunito'; c.textAlign = 'left'; c.fillText(ph.judul || 'nikita.nyanyi', 78, 148); c.fillStyle = 'rgba(255,255,255,0.75)'; c.font = '600 19px Nunito'; c.fillText('2 j', 78 + c.measureText(ph.judul || 'nikita.nyanyi').width + 34, 148);
    statusBar(c, true, ph.jam);
    const n = P.length; P.forEach((t, i) => { const k = clamp((lt - 0.3 - i * dur * 0.35) / 0.3); if (k <= 0) return; c.globalAlpha = k; stickerText(c, t, 270, 760 + i * 80, 38, 470); c.globalAlpha = 1; });
    if (jepret && lt < 0.25) { c.fillStyle = `rgba(255,255,255,${(1 - lt / 0.25) * 0.85})`; c.fillRect(0, 0, 540, 1080); } // jepret tangkapan layar
    return;
  }
  if (ph.jenis === 'menfess') { // unggahan akun menfess: tangkapan layar + suka naik + komentar
    const akun = ph.judul || 'menfess.nyuatan', suka = parseInt(P[0]) || 300;
    c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 1080); igHeader(c, akun, 'SMAN 1 NYUATAN', { group: 'MF', bg: '#5b2c83' });
    c.fillStyle = '#111'; c.fillRect(0, 200, 540, 470); videoNikita(c, 95, 210, 350, 450, lt * 0.0 + 1.3, { diam: true });
    c.save(); c.translate(270, 0); c.scale(0.62, 0.62); stickerText(c, 'Haha, konser tunggal.', 0, 870, 38, 520); stickerText(c, 'Penonton: kucingnya doang', 0, 950, 38, 520); c.restore();
    heart(c, 40, 712, 22, '#ed4956'); c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.arc(105, 706, 19, 0.6, Math.PI * 2 + 0.3); c.stroke();
    c.beginPath(); c.moveTo(150, 690); c.lineTo(190, 706); c.lineTo(150, 722); c.lineTo(158, 706); c.closePath(); c.stroke();
    c.fillStyle = '#111'; c.font = '800 23px Nunito'; c.textAlign = 'left'; c.fillText(`${Math.round(suka * clamp(0.45 + lt / Math.max(1, dur) * 0.6))} suka`, 22, 762);
    c.font = '500 21px Nunito'; c.fillText(akun + '  [kiriman] konser tunggal wkwk', 22, 794, 500); c.fillStyle = '#8e8e8e'; c.fillText('Lihat semua 214 komentar', 22, 824);
    comments(c, P.slice(1), 870, lt, dur); return;
  }
  if (ph.jenis === 'profil') { // akun Nikita: kosong
    c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam);
    c.fillStyle = '#111'; c.font = '800 30px Nunito'; c.textAlign = 'left'; c.fillText(ph.judul || 'nikita.nyanyi', 28, 120);
    avatar(c, 90, 230, 62, AV.nikita);
    [['0', 'postingan'], ['412', 'pengikut'], ['180', 'mengikuti']].forEach(([a, b], i) => { c.textAlign = 'center'; c.font = '800 30px Nunito'; c.fillText(a, 250 + i * 110, 225); c.font = '500 19px Nunito'; c.fillText(b, 250 + i * 110, 255); });
    c.textAlign = 'left'; c.font = '800 23px Nunito'; c.fillText('Nikita', 28, 335); c.font = '500 21px Nunito'; c.fillStyle = '#555'; c.fillText(P[0] || 'cover lagu dari kamar', 28, 365);
    c.fillStyle = '#efefef'; c.beginPath(); c.roundRect(28, 395, 484, 54, 12); c.fill(); c.fillStyle = '#111'; c.font = '800 21px Nunito'; c.textAlign = 'center'; c.fillText('Mengikuti', 270, 430);
    c.fillStyle = '#dbdbdb'; c.fillRect(0, 480, 540, 2); c.fillStyle = '#111'; c.fillRect(0, 480, 180, 3);
    // sisa unggahan memudar lalu kosong
    const fade = clamp(1 - lt / Math.max(0.8, dur * 0.35));
    if (fade > 0) { c.globalAlpha = fade; for (let i = 0; i < 9; i++) { const gx = (i % 3) * 181, gy = 485 + Math.floor(i / 3) * 181; videoNikita(c, gx, gy, 179, 179, 1 + i, { diam: true, kucing: i % 2 === 0 }); } c.globalAlpha = 1; }
    c.globalAlpha = 1 - fade; c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.arc(270, 640, 62, 0, Math.PI * 2); c.stroke(); c.strokeRect(238, 618, 64, 46); c.beginPath(); c.arc(270, 641, 14, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#111'; c.font = '900 34px Nunito'; c.textAlign = 'center'; c.fillText('Belum Ada Postingan', 270, 760); c.globalAlpha = 1; c.textAlign = 'left';
    return;
  }
  if (ph.jenis === 'hitam') { // story latar hitam polos tanpa stiker
    c.fillStyle = '#000'; c.fillRect(0, 0, 540, 1080); statusBar(c, true, ph.jam);
    c.fillStyle = '#fff'; c.font = '800 34px Nunito'; c.textAlign = 'center';
    let y = 470 - P.length * 40; const baru = P.filter(t => t.startsWith('>')).length; let j = 0;
    P.forEach((t0) => { const anim = t0.startsWith('>'); const t = anim ? t0.slice(1) : t0; const ls = wrapLines(c, t, 440); const tot = t.length; let shown = tot;
      if (anim) { const a0 = (j / baru) * dur * 0.8, a1 = ((j + 1) / baru) * dur * 0.8; shown = Math.round(tot * clamp((lt - a0) / Math.max(0.3, a1 - a0))); j++; }
      let left = shown; for (const l of ls) { c.fillText(l.slice(0, Math.max(0, left)), 270, y); left -= l.length + 1; y += 50; } y += 24; });
    if (!kirim && Math.floor(lt * 2) % 2) c.fillRect(268, y - 30, 4, 40);
    const up = kirim ? clamp((lt - dur * 0.5) / 0.4) : 0;
    c.fillStyle = 'rgba(255,255,255,0.15)'; c.beginPath(); c.roundRect(40, 960, 220, 70, 35); c.fill(); avatar(c, 80, 995, 22, AV.kharan); c.fillStyle = '#fff'; c.font = '700 21px Nunito'; c.textAlign = 'left'; c.fillText('Cerita Anda', 110, 1003);
    c.fillStyle = up > 0 ? '#3897f0' : '#fff'; c.beginPath(); c.roundRect(300, 960, 200, 70, 35); c.fill(); c.fillStyle = up > 0 ? '#fff' : '#111'; c.textAlign = 'center'; c.fillText(up > 0.9 ? 'Terkirim' : up > 0 ? 'Mengunggah...' : 'Bagikan', 400, 1003);
    c.textAlign = 'left'; return;
  }
  if (ph.jenis === 'video') { // unggahan video baru Nikita + komentar
    c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 1080); igHeader(c, ph.judul || 'nikita.nyanyi', 'Baru saja', AV.nikita);
    videoNikita(c, 0, 200, 540, 560, lt + 0.5);
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 752, 540, 8); c.fillStyle = '#fff'; c.fillRect(0, 752, 540 * clamp(0.2 + lt / 20), 8);
    heart(c, 40, 802, 22, null); c.fillStyle = '#111'; c.font = '800 22px Nunito'; c.textAlign = 'left'; c.fillText('Komentar', 22, 858);
    comments(c, P, 900, lt, dur, { semua: true }); return;
  }
}

// foto langit senja (dipakai di unggahan & story)
export function senja(c, x, y, w, h, lt = 0) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3b2a6b'); g.addColorStop(0.45, '#d9607a'); g.addColorStop(0.75, '#f6a35c'); g.addColorStop(1, '#f9d38a'); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,240,200,0.95)'; c.beginPath(); c.arc(x + w * 0.62, y + h * 0.74, w * 0.09, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x + w * (0.2 + i * 0.22) + Math.sin(lt * 0.3 + i) * 6, y + h * (0.25 + (i % 2) * 0.12), w * 0.14, h * 0.025, 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = '#2a1f3d'; c.beginPath(); c.moveTo(x, y + h); for (let i = 0; i <= 12; i++) { const xx = x + w * i / 12, hh = h * (0.12 + ((i * 7) % 5) * 0.03); c.lineTo(xx, y + h - hh); c.lineTo(xx + w / 24, y + h - hh); } c.lineTo(x + w, y + h); c.fill();
  c.restore();
}
const NAMA = ['gelly', 'stefan', 'nava', 'kak.dika', 'justin', 'febri.g', 'raka_x', 'misel.s', 'aulia_', 'gabriel', 'septi.r', 'tio_', 'manohara', 'dayinta', 'bima.a', 'sera.k'];
const LOGO = {}; if (typeof Image !== 'undefined') for (const [k, f] of [['kb', 'aset/logo_kokbegini.png'], ['hm', 'aset/logo_hmm.png']]) { const im = new Image(); im.src = f; LOGO[k] = im; }
export function drawIG2(c, ph, lt, dur) {
  const P = ph.pesan || [];
  if (ph.jenis === 'akunDaftar') { // daftar akun admin: dua akun tetap upload, Harita libur sementara
    const nm = (P[0] || 'kokbegini.verse • Hmm, Yuk Cari Tau!').split('•').map(x => x.trim());
    c.fillStyle = '#f4f6fa'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam); c.fillStyle = '#111'; c.font = '900 34px Nunito'; c.textAlign = 'left'; c.fillText(ph.judul || 'Tetap Upload', 32, 140);
    c.fillStyle = '#666'; c.font = '600 21px Nunito'; c.fillText('Akun yang tetap aktif selama liburan', 32, 176);
    const kartu = [[nm[0], 'Cerita POV kejadian nyeleneh', '#4b0f6e', 'kb', true], [nm[1] || 'Hmm, Yuk Cari Tau!', 'Ilmu pengetahuan sehari-hari', '#0b1450', 'hm', true], ['Harita', 'Cerita sekolah • istirahat dulu', '#e8913a', 'H', false]];
    kartu.forEach(([n, ket, warna, ini, aktif], i) => { const k = clamp((lt - 0.2 - i * 0.45) / 0.4); if (k <= 0) return; const y = 220 + i * 210 + (1 - k) * 40; c.globalAlpha = k * (aktif ? 1 : 0.6);
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(28, y, 484, 180, 22); c.fill(); c.strokeStyle = aktif ? warna : '#ccc'; c.lineWidth = 4; c.stroke();
      const lg = LOGO[ini]; if (lg && lg.complete && lg.naturalWidth) { c.save(); c.beginPath(); if (ini === 'kb') c.arc(100, y + 90, 54, 0, Math.PI * 2); else c.roundRect(46, y + 36, 108, 108, 20); c.clip(); c.drawImage(lg, 46, y + 36, 108, 108); c.restore(); }
      else { c.fillStyle = warna; c.beginPath(); c.arc(100, y + 90, 50, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 34px Nunito'; c.textAlign = 'center'; c.fillText(ini.toUpperCase(), 100, y + 102); c.textAlign = 'left'; }
      c.fillStyle = '#111'; c.font = '900 ' + (n.length > 15 ? 26 : 30) + 'px Nunito'; c.fillText(n, 170, y + 70); c.fillStyle = '#555'; c.font = '600 19px Nunito'; c.fillText(ket, 170, y + 102);
      c.fillStyle = aktif ? '#e6f7ee' : '#fdeee0'; c.beginPath(); c.roundRect(170, y + 120, aktif ? 210 : 220, 38, 19); c.fill(); c.fillStyle = aktif ? '#1e8e4f' : '#c0601a'; c.font = '800 19px Nunito'; c.fillText(aktif ? '● Upload seperti biasa' : '⏸ Libur sementara', 184, y + 146); c.globalAlpha = 1; });
    return;
  }
  if (ph.jenis === 'akun') { // profil Instagram dua akun lain (kokbegini.verse lalu hmmyukcaritau), digeser seperti berpindah akun
    const prof = (x0, A) => { c.save(); c.translate(x0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam);
      c.fillStyle = '#111'; c.textAlign = 'center'; c.font = '800 30px Nunito'; c.fillText(A.user, 270, 128); c.textAlign = 'left'; c.font = '700 34px Nunito'; c.fillText('‹', 22, 130);
      const lg = LOGO[A.logo]; c.save(); c.beginPath(); c.arc(100, 250, 70, 0, Math.PI * 2); c.clip(); if (lg && lg.complete && lg.naturalWidth) c.drawImage(lg, 30, 180, 140, 140); else { c.fillStyle = A.warna; c.fillRect(30, 180, 140, 140); } c.restore();
      c.font = '800 24px Nunito'; c.fillStyle = '#111'; c.fillText(A.nama, 200, 210); [[A.post, 'postingan'], [A.ikut, 'pengikut'], [A.mengikuti, 'mengikuti']].forEach(([n, l], k) => { c.font = '800 28px Nunito'; c.fillText(n, 200 + k * 112, 258); c.font = '500 19px Nunito'; c.fillText(l, 200 + k * 112, 286); });
      c.font = '500 21px Nunito'; c.fillStyle = '#222'; A.bio.forEach((b, k) => c.fillText(b, 30, 362 + k * 29));
      const by = 362 + A.bio.length * 29 + 20; c.fillStyle = '#0095f6'; c.beginPath(); c.roundRect(30, by, 230, 52, 12); c.fill(); c.fillStyle = '#efefef'; c.beginPath(); c.roundRect(274, by, 236, 52, 12); c.fill();
      c.textAlign = 'center'; c.font = '800 22px Nunito'; c.fillStyle = '#fff'; c.fillText('Ikuti', 145, by + 34); c.fillStyle = '#111'; c.fillText('Kirim pesan', 392, by + 34);
      const ty = by + 80; c.fillStyle = '#111'; c.fillRect(0, ty + 52, 135, 3); c.font = '700 26px Nunito'; ['▦', '▷', '⟳', '☺'].forEach((g, k) => { c.fillStyle = k ? '#888' : '#111'; c.fillText(g, 67 + k * 135, ty + 36); }); c.textAlign = 'left';
      const gy = ty + 58, tw = 178, th = 236; for (let k = 0; k < 6; k++) { const gx = (k % 3) * 181, yy = gy + Math.floor(k / 3) * 239; A.tile(gx, yy, tw, th, k);
        c.fillStyle = '#fff'; c.beginPath(); c.roundRect(gx + tw - 34, yy + 10, 24, 24, 6); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.moveTo(gx + tw - 26, yy + 15); c.lineTo(gx + tw - 26, yy + 29); c.lineTo(gx + tw - 15, yy + 22); c.fill();
        if (A.views) { c.fillStyle = '#fff'; c.font = '700 20px Nunito'; c.fillText('▷ ' + A.views[k], gx + 10, yy + th - 12); } }
      c.restore(); };
    const KB = { user: 'kokbegini.verse', nama: 'KOKBEGINI?', logo: 'kb', warna: '#4b0f6e', post: '6', ikut: '27', mengikuti: '3', bio: ['Selamat datang di semesta yang serba', '"kok begini?"', 'POV aneh, absurd, dan tidak sesuai naskah.'],
      tile: (x, y, w, h, k) => { c.fillStyle = ['#cfc3ea', '#d8cdef', '#c9bfe6', '#d3c8ee', '#cdc2ea', '#d6ccef'][k]; c.fillRect(x, y, w, h); c.fillStyle = '#b3a6dc'; c.fillRect(x, y + h * 0.62, w, h * 0.38); c.fillStyle = ['#f2c14e', '#7b5cc9', '#5b8def', '#f2c14e', '#7b5cc9', '#5b8def'][k]; c.fillRect(x + w * 0.15, y + h * 0.2, w * 0.3, h * 0.28);
        for (let q = 0; q < 2; q++) { const fx = x + w * (0.4 + q * 0.28), fy = y + h * 0.48; c.fillStyle = '#e9b48a'; c.beginPath(); c.arc(fx, fy, 14, 0, Math.PI * 2); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(fx, fy - 7, 14, Math.PI, 0); c.fill(); c.fillStyle = ['#fff', '#2fb5a3', '#f2c14e'][(k + q) % 3]; c.fillRect(fx - 13, fy + 14, 26, 40); } } };
    const HM = { user: 'hmmyukcaritau', nama: 'Hmm yuk cari tau', logo: 'hm', warna: '#0b1450', post: '38', ikut: '11', mengikuti: '5', bio: ['Membahas seputar info dan fakta unik', 'setiap hari'], views: ['144', '163', '9', '87', '120', '56'],
      tile: (x, y, w, h, k) => { c.fillStyle = '#0a0d14'; c.fillRect(x, y, w, h); c.strokeStyle = '#f5c400'; c.lineWidth = 4; c.beginPath(); c.arc(x + w / 2, y + h * 0.42, 26, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#f5c400'; c.font = '900 30px Nunito'; c.textAlign = 'center'; c.fillText('?', x + w / 2, y + h * 0.42 + 11); c.textAlign = 'left'; } };
    const sw0 = clamp((lt - dur * 0.5) / 0.45), sw = sw0 * sw0 * (3 - 2 * sw0); prof(-540 * sw, KB); if (sw > 0) prof(540 * (1 - sw), HM);
    return;
  }
  if (ph.jenis === 'unggah') { // unggah foto senja ke beranda + kutipan
    c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam); c.fillStyle = '#111'; c.font = '800 28px Nunito'; c.textAlign = 'left'; c.fillText('Postingan baru', 30, 118);
    senja(c, 30, 160, 480, 480, lt); c.font = '500 23px Nunito'; c.fillStyle = '#333'; const cap = P[0] || ''; const n = Math.round(cap.length * clamp(lt / Math.max(0.6, dur * 0.55)));
    wrapLines(c, cap.slice(0, n), 470).forEach((l, i) => c.fillText(l, 34, 690 + i * 32));
    const k = clamp((lt - dur * 0.65) / 0.3); c.fillStyle = k > 0 ? '#1877f2' : '#4c9bff'; c.beginPath(); c.roundRect(30, 880, 480, 76, 16); c.fill(); c.fillStyle = '#fff'; c.font = '800 28px Nunito'; c.textAlign = 'center'; c.fillText(k > 0.9 ? 'Terkirim ✓' : 'Bagikan', 270, 928); c.textAlign = 'left'; return;
  }
  if (ph.jenis === 'storyLagu') { // story: foto senja + stiker lagu akustik
    c.fillStyle = '#000'; c.fillRect(0, 0, 540, 1080); senja(c, 0, 90, 540, 900, lt); statusBar(c, true, ph.jam);
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(16, 100, 508, 5); c.fillStyle = '#fff'; c.fillRect(16, 100, 508 * clamp(0.1 + lt / 15), 5);
    avatar(c, 46, 140, 22, AV.aldo); c.fillStyle = '#fff'; c.font = '800 22px Nunito'; c.fillText(ph.judul || 'aldo.p', 78, 148);
    c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.roundRect(90, 380, 360, 110, 20); c.fill(); c.fillStyle = '#e8913a'; c.beginPath(); c.roundRect(108, 398, 74, 74, 12); c.fill();
    c.fillStyle = '#fff'; c.font = '800 40px Nunito'; c.textAlign = 'center'; c.fillText('♪', 145, 450); c.textAlign = 'left'; c.fillStyle = '#111'; c.font = '800 22px Nunito'; c.fillText(P[0] || 'Pelan (akustik)', 196, 425);
    c.fillStyle = '#666'; c.font = '600 18px Nunito'; c.fillText(P[1] || 'potongan lagu', 196, 452); for (let i = 0; i < 14; i++) { c.fillStyle = '#e8913a'; const hh = 6 + Math.abs(Math.sin(lt * 5 + i)) * 14; c.fillRect(196 + i * 16, 476 - hh, 8, hh); }
    if (P[2]) { stickerText(c, P[2], 270, 640, 30, 470); } return;
  }
  const fotoTeman = (x0, y0, w, h, siapa, o = {}) => { // foto kecil: latar taman sore + tokoh (avatar) — dipakai kamera, galeri, kiriman
    c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, o.senja ? '#f0a068' : '#f6c48a'); g.addColorStop(1, o.senja ? '#f2dcb0' : '#9ccf7a'); c.fillStyle = g; c.fillRect(x0, y0, w, h);
    if (!o.senja) { c.fillStyle = '#2c2c2c'; for (let i = 0; i < 3; i++) c.fillRect(x0 + w * (0.2 + i * 0.3), y0 + h * 0.15, w * 0.02, h * 0.55); c.fillStyle = '#fff2c0'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x0 + w * (0.21 + i * 0.3), y0 + h * 0.15, w * 0.035, 0, Math.PI * 2); c.fill(); } }
    siapa.forEach((n, i) => { const r = Math.min(w, h) * (o.kecil ? 0.09 : 0.2) / Math.max(1, siapa.length * 0.6), cx = o.kecil ? x0 + w * 0.88 : x0 + w * (siapa.length === 1 ? 0.5 : 0.25 + i * 0.5 / Math.max(1, siapa.length - 1)), cy = o.kecil ? y0 + h * 0.3 : y0 + h * 0.55;
      if (o.kecil) c.filter = 'blur(2px)'; c.fillStyle = (avOf(n, i).bg); c.beginPath(); c.roundRect(cx - r * 1.1, cy + r * 0.8, r * 2.2, r * 2.4, r * 0.5); c.fill(); avatar(c, cx, cy, r, avOf(n, i)); c.filter = 'none'; });
    c.restore(); };
  if (ph.jenis === 'kamera') { // kamera ponsel: jendela bidik ke tiga teman + tombol jepret
    c.fillStyle = '#000'; c.fillRect(0, 0, 540, 1080); fotoTeman(0, 140, 540, 720, P.length ? P : ['nava', 'febri', 'gabriel']);
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; for (const f of [1 / 3, 2 / 3]) { c.beginPath(); c.moveTo(540 * f, 140); c.lineTo(540 * f, 860); c.stroke(); c.beginPath(); c.moveTo(0, 140 + 720 * f); c.lineTo(540, 140 + 720 * f); c.stroke(); }
    const kl = (lt % 1.6) < 0.12; c.fillStyle = '#fff'; c.beginPath(); c.arc(270, 960, kl ? 40 : 46, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(270, 960, 56, 0, Math.PI * 2); c.stroke();
    if (kl) { c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(0, 140, 540, 720); } c.fillStyle = '#ffd84a'; c.font = '700 22px Nunito'; c.textAlign = 'center'; c.fillText('FOTO', 270, 900); c.textAlign = 'left'; statusBar(c, true, ph.jam); return;
  }
  if (ph.jenis === 'galeri') { // galeri: kisi foto teman; mode 'pilih' (dicentang), 'cari' (gulir ke atas, tidak ada Aldo), 'bulanLalu' (Aldo kecil buram di pojok)
    const mode = P[0] || 'pilih'; c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam); c.fillStyle = '#111'; c.font = '800 30px Nunito'; c.textAlign = 'left'; c.fillText(mode === 'bulanLalu' ? 'Galeri • Bulan lalu' : 'Galeri • Hari ini', 24, 120);
    const sets = mode === 'bulanLalu' ? [['dika'], ['aldos'], ['dika', 'aldos'], ['dika'], ['aldos', 'dika'], ['aldos'], ['dika'], ['dika', 'aldos'], ['aldos']] : [['nava'], ['febri'], ['gabriel'], ['nava', 'febri'], ['gabriel'], ['febri'], ['nava'], ['gabriel', 'nava'], ['febri', 'gabriel'], ['nava'], ['gabriel'], ['febri']];
    const off = mode === 'cari' ? -((lt * 120) % 300) : 0;
    sets.forEach((ss, i) => { const x = 6 + (i % 3) * 178, y = 150 + Math.floor(i / 3) * 178 - off; if (y > 1080 || y < -180) return; fotoTeman(x, y, 174, 174, ss);
      if (mode === 'bulanLalu') fotoTeman(x, y, 174, 174, ['aldo'], { kecil: true });
      if (mode === 'pilih' && lt > i * 0.18) { c.fillStyle = '#2d7dd2'; c.beginPath(); c.arc(x + 150, y + 24, 16, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 20px Nunito'; c.fillText('✓', x + 143, y + 31); } });
    if (mode === 'cari' && lt > dur * 0.5) { c.fillStyle = 'rgba(0,0,0,0.6)'; c.beginPath(); c.roundRect(40, 900, 460, 90, 20); c.fill(); c.fillStyle = '#fff'; c.font = '800 26px Nunito'; c.textAlign = 'center'; c.fillText('64 foto • Aldo: 0', 270, 955); c.textAlign = 'left'; }
    return;
  }
  if (ph.jenis === 'fotoKirim') { // chat pribadi: foto Aldo tersenyum di bawah cahaya senja
    c.fillStyle = '#efe7dc'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam); c.fillStyle = '#075e54'; c.fillRect(0, 70, 540, 100); avatar(c, 60, 120, 30, AV.nava || avOf('nava', 0)); c.fillStyle = '#fff'; c.font = '800 28px Nunito'; c.textAlign = 'left'; c.fillText(ph.judul || 'Nava', 104, 130);
    const k = clamp((lt - 0.3) / 0.5); c.globalAlpha = k; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(40, 230, 380, 470, 18); c.fill(); fotoTeman(52, 242, 356, 400, ['aldo'], { senja: true });
    c.fillStyle = '#111'; c.font = '600 22px Nunito'; c.fillText(P[0] || 'Cakep banget! 📸', 56, 680); c.globalAlpha = 1; return;
  }
  if (ph.jenis === 'transfer') { // m-banking: penerima, nominal diketik, tombol Kirim -> Transfer Berhasil
    const [ke, nominal] = [P[0] || 'Stefan', P[1] || '12.000']; c.fillStyle = '#f4f6fa'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam);
    c.fillStyle = '#1f5fae'; c.fillRect(0, 70, 540, 100); c.fillStyle = '#fff'; c.font = '900 32px Nunito'; c.textAlign = 'left'; c.fillText('Transfer', 26, 132);
    c.fillStyle = '#555'; c.font = '700 22px Nunito'; c.fillText('Penerima', 30, 222); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(26, 236, 488, 90, 14); c.fill();
    c.fillStyle = '#2f4b7c'; c.beginPath(); c.arc(76, 281, 28, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 26px Nunito'; c.textAlign = 'center'; c.fillText(ke[0], 76, 290); c.textAlign = 'left'; c.fillStyle = '#111'; c.font = '800 28px Nunito'; c.fillText(ke, 120, 291);
    c.fillStyle = '#555'; c.font = '700 22px Nunito'; c.fillText('Nominal', 30, 380); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(26, 394, 488, 100, 14); c.fill(); c.strokeStyle = '#1f5fae'; c.lineWidth = 3; c.stroke();
    const n = Math.round(nominal.length * clamp(lt / Math.max(0.6, dur * 0.45))), shown = nominal.slice(0, n); c.fillStyle = '#111'; c.font = '900 46px Nunito'; c.fillText('Rp ' + shown, 50, 462);
    if (n < nominal.length && Math.floor(lt * 3) % 2) { c.fillRect(56 + c.measureText('Rp ' + shown).width, 422, 3, 50); }
    const tekan = clamp((lt - dur * 0.6) / 0.25), ok = clamp((lt - dur * 0.72) / 0.3);
    c.fillStyle = tekan > 0 ? '#16477f' : '#1f5fae'; c.beginPath(); c.roundRect(26, 860, 488, 90, 18); c.fill(); c.fillStyle = '#fff'; c.font = '900 34px Nunito'; c.textAlign = 'center'; c.fillText('Kirim', 270, 918);
    if (ok > 0) { c.globalAlpha = ok; c.fillStyle = 'rgba(255,255,255,0.97)'; c.beginPath(); c.roundRect(60, 520, 420, 250, 26); c.fill(); c.fillStyle = '#27ae60'; c.beginPath(); c.arc(270, 600, 44, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(250, 600); c.lineTo(266, 616); c.lineTo(292, 586); c.stroke(); c.fillStyle = '#111'; c.font = '800 30px Nunito'; c.fillText('Transfer Berhasil', 270, 690); c.fillStyle = '#555'; c.font = '700 24px Nunito'; c.fillText('Rp ' + nominal + ' ke ' + ke, 270, 732); c.globalAlpha = 1; }
    c.textAlign = 'left'; return;
  }
  if (ph.jenis === 'pengingat') { // aplikasi pengingat: judul diketik, tanggal besok, tombol Simpan
    const judul = P[0] || 'Uang Stefan, jangan dipakai'; c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam);
    c.fillStyle = '#e67e22'; c.fillRect(0, 70, 540, 100); c.fillStyle = '#fff'; c.font = '900 32px Nunito'; c.textAlign = 'left'; c.fillText('Pengingat Baru', 26, 132);
    c.fillStyle = '#555'; c.font = '700 22px Nunito'; c.fillText('Judul', 30, 222); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(26, 236, 488, 120, 14); c.fill(); c.strokeStyle = '#e67e22'; c.lineWidth = 3; c.stroke();
    const n = Math.round(judul.length * clamp(lt / Math.max(0.6, dur * 0.7))), shown = judul.slice(0, n); c.fillStyle = '#111'; c.font = '800 28px Nunito';
    const ws = shown.length > 22 ? [shown.slice(0, shown.lastIndexOf(' ', 22) + 1 || 22), shown.slice(shown.lastIndexOf(' ', 22) + 1 || 22)] : [shown]; ws.forEach((l, i) => c.fillText(l, 46, 285 + i * 38));
    if (n < judul.length && Math.floor(lt * 3) % 2) c.fillRect(50 + c.measureText(ws[ws.length - 1]).width, 258 + (ws.length - 1) * 38, 3, 36);
    c.fillStyle = '#555'; c.font = '700 22px Nunito'; c.fillText('Waktu', 30, 410); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(26, 424, 488, 80, 14); c.fill(); c.fillStyle = '#111'; c.font = '700 26px Nunito'; c.fillText('⏰  Besok, 06.30', 46, 474);
    c.fillStyle = '#e67e22'; c.beginPath(); c.roundRect(26, 860, 488, 90, 18); c.fill(); c.fillStyle = '#fff'; c.font = '900 34px Nunito'; c.textAlign = 'center'; c.fillText('Simpan', 270, 918); c.textAlign = 'left'; return;
  }
  if (ph.jenis === 'transaksi') { // aplikasi transaksi konter: nomor tujuan diketik, produk, tombol kirim → sukses; mode 'salah' = digit akhir 8 tertekan jadi 9
    const [nomor, produk, mode] = [P[0] || '0812 3456 7898', P[1] || 'Paket Data 10 GB', P[2] || 'ketik'];
    c.fillStyle = '#f4f6fa'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam); c.fillStyle = '#c0392b'; c.fillRect(0, 70, 540, 100); c.fillStyle = '#fff'; c.font = '900 32px Nunito'; c.textAlign = 'left'; c.fillText('ALDO CELL • Transaksi', 26, 132);
    c.fillStyle = '#555'; c.font = '700 22px Nunito'; c.fillText('Nomor tujuan', 30, 222); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(26, 236, 488, 80, 14); c.fill(); c.strokeStyle = '#c0392b'; c.lineWidth = 3; c.stroke();
    const target = mode === 'salah' ? nomor.slice(0, -1) + '9' : nomor; const pace = mode === 'pelan' ? 0.75 : 0.5; const n = Math.round(target.length * clamp(lt / Math.max(0.6, dur * pace)));
    const shown = target.slice(0, n); c.font = '800 38px "Courier New", monospace'; c.fillStyle = '#111'; c.fillText(shown, 48, 290);
    if (mode === 'salah' && n >= target.length) { const w = c.measureText(shown.slice(0, -1)).width; c.fillStyle = 'rgba(231,76,60,0.25)'; c.fillRect(44 + w, 252, 26, 50); }
    if (n < target.length && Math.floor(lt * 3) % 2) { c.fillStyle = '#111'; c.fillRect(50 + c.measureText(shown).width, 255, 3, 44); }
    c.fillStyle = '#555'; c.font = '700 22px Nunito'; c.fillText('Produk', 30, 360); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(26, 374, 488, 80, 14); c.fill(); c.fillStyle = '#111'; c.font = '700 28px Nunito'; c.fillText(produk, 48, 424);
    const tekan = clamp((lt - dur * (pace + 0.15)) / 0.25), ok = clamp((lt - dur * (pace + 0.3)) / 0.3);
    c.fillStyle = tekan > 0 ? '#962d22' : '#c0392b'; c.beginPath(); c.roundRect(26, 860, 488, 90, 18); c.fill(); c.fillStyle = '#fff'; c.font = '900 34px Nunito'; c.textAlign = 'center'; c.fillText(mode === 'ketik' ? 'Kirim' : 'Konfirmasi', 270, 918);
    if (ok > 0 && mode !== 'ketik') { c.globalAlpha = ok; c.fillStyle = 'rgba(255,255,255,0.96)'; c.beginPath(); c.roundRect(60, 520, 420, 250, 26); c.fill(); c.fillStyle = '#27ae60'; c.beginPath(); c.arc(270, 600, 44, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 46px Nunito'; c.fillText('✓', 270, 616);
      c.fillStyle = '#111'; c.font = '800 30px Nunito'; c.fillText('Transaksi Sukses', 270, 690); c.fillStyle = '#555'; c.font = '600 22px "Courier New", monospace'; c.fillText(target, 270, 732); c.globalAlpha = 1; }
    c.textAlign = 'left'; return;
  }
  if (ph.jenis === 'riwayat') { // riwayat transaksi: nomor terkirim vs kontak, digit terakhir berbeda disorot
    const kirim = P[0] || '0812 3456 7899', kontak = P[1] || '0812 3456 7898'; c.fillStyle = '#f4f6fa'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam);
    c.fillStyle = '#c0392b'; c.fillRect(0, 70, 540, 100); c.fillStyle = '#fff'; c.font = '900 32px Nunito'; c.textAlign = 'left'; c.fillText('Riwayat Transaksi', 26, 132);
    const rows = [['16.42', 'Pulsa 50.000', '0857 2211 4406'], ['16.40', 'Token Listrik 50.000', '1420 8833 5512'], ['16.40', 'Paket Data 10 GB', kirim]];
    rows.forEach(([j, p, nmr], i) => { const y = 200 + i * 130, hl = i === 2; c.fillStyle = hl ? '#fff4e0' : '#fff'; c.beginPath(); c.roundRect(20, y, 500, 112, 14); c.fill(); if (hl) { c.strokeStyle = '#e67e22'; c.lineWidth = 3; c.stroke(); }
      c.fillStyle = '#111'; c.font = '800 24px Nunito'; c.fillText(p, 40, y + 40); c.fillStyle = '#666'; c.font = '600 22px "Courier New", monospace'; c.fillText(nmr, 40, y + 80); c.fillStyle = '#27ae60'; c.font = '800 20px Nunito'; c.textAlign = 'right'; c.fillText('SUKSES • ' + j, 500, y + 40); c.textAlign = 'left'; });
    const k = clamp((lt - dur * 0.35) / 0.4); c.globalAlpha = k;
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(20, 640, 500, 260, 18); c.fill(); c.fillStyle = '#111'; c.font = '800 24px Nunito'; c.fillText('Cocokkan nomor', 40, 684);
    c.font = '700 21px Nunito'; c.fillStyle = '#666'; c.fillText('Terkirim ke', 40, 730); c.fillText('Kontak: Stefan', 40, 820);
    c.font = '800 36px "Courier New", monospace'; [[kirim, 772], [kontak, 862]].forEach(([nm, y], j) => { c.fillStyle = '#111'; c.fillText(nm.slice(0, -1), 40, y); const w = c.measureText(nm.slice(0, -1)).width; c.fillStyle = j ? '#27ae60' : '#e74c3c'; c.fillText(nm.slice(-1), 40 + w, y);
      if (lt > dur * 0.6) { c.strokeStyle = j ? '#27ae60' : '#e74c3c'; c.lineWidth = 4; c.beginPath(); c.arc(40 + w + 11, y - 12, 26, 0, Math.PI * 2); c.stroke(); } });
    c.globalAlpha = 1; return;
  }
  if (ph.jenis === 'kalkulator') { // aplikasi kalkulator: baris hitungan diketik bergantian
    c.fillStyle = '#111'; c.fillRect(0, 0, 540, 1080); statusBar(c, true, ph.jam);
    const n = P.length; let y = 200; c.textAlign = 'right';
    P.forEach((t0, i) => { const k = clamp((lt - i * dur * 0.8 / Math.max(1, n)) / (dur * 0.8 / Math.max(1, n))); if (k <= 0) return; const t = t0.slice(0, Math.max(1, Math.round(t0.length * k)));
      c.fillStyle = i === n - 1 ? '#fff' : '#9aa0a6'; c.font = `${i === n - 1 ? 700 : 500} ${i === n - 1 ? 46 : 34}px Nunito`; c.fillText(t, 500, y); y += i === n - 1 ? 64 : 52; });
    c.textAlign = 'center'; const K = [['C', '±', '%', '÷'], ['7', '8', '9', '×'], ['4', '5', '6', '−'], ['1', '2', '3', '+'], ['0', ',', '⌫', '=']];
    K.forEach((row, r) => row.forEach((kk, j) => { const x = 82 + j * 125, yy = 590 + r * 110; c.fillStyle = j === 3 ? '#f39c12' : r === 0 ? '#a5a5a5' : '#333'; c.beginPath(); c.arc(x, yy, 48, 0, Math.PI * 2); c.fill();
      c.fillStyle = r === 0 && j < 3 ? '#111' : '#fff'; c.font = '600 38px Nunito'; c.fillText(kk, x, yy + 13); }));
    c.textAlign = 'left'; return;
  }
  if (ph.jenis === 'kunci') { // daftar penonton lalu layar dikunci: gelap memantulkan wajah
    const k = clamp((lt - dur * 0.4) / 0.25);
    if (k < 1) { drawIG2(c, { ...ph, jenis: 'penonton', pesan: ['106', '106'] }, lt, dur); }
    c.fillStyle = `rgba(0,0,0,${k})`; c.fillRect(0, 0, 540, 1080);
    if (k > 0.5) { c.globalAlpha = (k - 0.5) * 0.5; c.fillStyle = '#3a4a66'; c.beginPath(); c.roundRect(150, 360, 240, 230, 50); c.fill(); c.fillRect(120, 590, 300, 300); c.globalAlpha = 1; }
    return;
  }
  if (ph.jenis === 'penonton') { // daftar penonton story, ditarik untuk disegarkan berkali-kali
    const a = parseInt(P[0]) || 0, b = parseInt(P[1]) || a, nama = P.slice(2).filter(n => !n.startsWith('#')); c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 1080); statusBar(c, false, ph.jam);
    senja(c, 200, 120, 140, 230, lt); const per = 1.4, ph2 = (lt % per) / per, tarik = ph2 < 0.45 ? Math.sin(ph2 / 0.45 * Math.PI) : 0;
    const cnt = Math.round(a + (b - a) * clamp(lt / Math.max(0.5, dur * 0.9))); c.fillStyle = '#111'; c.font = '800 26px Nunito'; c.textAlign = 'center'; c.fillText(`👁 ${cnt} penonton`, 270, 400); c.textAlign = 'left';
    c.fillStyle = '#dbdbdb'; c.fillRect(0, 420, 540, 2); const dy = tarik * 70;
    if (tarik > 0.05) { c.strokeStyle = '#999'; c.lineWidth = 5; c.beginPath(); c.arc(270, 455 + dy * 0.3, 16, lt * 8, lt * 8 + 4.5); c.stroke(); }
    const list = (nama.length ? nama : NAMA).concat(NAMA); const off = Math.floor(lt / per);
    const kosong = (ph.pesan || []).includes('#kosong'); if (kosong) { c.strokeStyle = '#bbb'; c.setLineDash([8, 6]); c.lineWidth = 3; c.beginPath(); c.roundRect(30, 450 + dy, 480, 56, 12); c.stroke(); c.setLineDash([]); c.fillStyle = '#aaa'; c.font = 'italic 600 20px Nunito'; c.fillText('...', 60, 486 + dy); }
    for (let i = 0; i < 9; i++) { const nm = list[(i + off * 2) % list.length]; const y = 480 + dy + i * 66 + (kosong ? 50 : 0); avatar(c, 56, y + 18, 24, avOf(nm, i)); c.fillStyle = '#111'; c.font = '700 23px Nunito'; c.fillText(nm, 96, y + 26); if ((i + off) % 3 === 0) { c.fillStyle = '#e74c3c'; c.font = '700 22px Nunito'; c.fillText('♥', 480, y + 26); } }
    // tanda tarik-untuk-menyegarkan (tanpa tangan menutupi layar)
    if (tarik > 0.05) { c.fillStyle = `rgba(120,120,120,${tarik})`; c.font = '600 18px Nunito'; c.textAlign = 'center'; c.fillText('↓ tarik untuk menyegarkan', 270, 445 + dy * 0.2); c.textAlign = 'left'; } return;
  }
}
