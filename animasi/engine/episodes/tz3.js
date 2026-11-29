// Teaser sinematik "SATU TANGKAPAN LAYAR" — selaras lagu "Malam Ini Aku Bersuara" (indie folk), disunting jadi 90 dtk, landscape (LAND=1).
// Bagian layar terbelah (22,2–32,3): episode ini = sisi kiri (Nikita), tz3k = sisi kanan (Kharan); digabung ffmpeg di teaser3/buat_teaser3.py.
import { autoShot } from '../lib/auto.js';
import { ease, seg, mixGrade, W, H } from '../lib/core.js';
import { videoNikita } from '../lib/igui.js';

export const duration = 90;
const D = [];
function s(t0, t1, loc, cast, cam, o = {}) { D.push({ t0, t1, loc, cast, cam, expr: o.e || {}, pose: o.p || {}, acts: o.a || [], hold: {}, talk: o.talk || [], camFix: o.fix, camEnd: o.end, sepi: o.sepi, ...(o.x || {}) }); }
function hp(t0, t1, loc, cast, phone, o = {}) { D.push({ t0, t1, loc, cast, cam: 'hp', expr: {}, pose: o.p || {}, talk: [], acts: [], hold: {}, jam: o.jam, phone }); }
const NIK = { pinggirKasur: 'nikita' };

// INTRO 0–22,2: kamar Nikita, ukulele, ponsel merekam di atas buku, kucing tidur
s(0, 7.0, 'kamarNikita', NIK, 'lebar', { p: { nikita: 'ukulele' }, e: { nikita: 'merem' }, fix: { pos: [-1.3, 1.9, 0.9], look: [1.2, 1.15, -1.2], fov: 46 }, end: { pos: [-0.7, 1.8, 0.4], look: [1.3, 1.2, -1.25], fov: 42 }, x: { hitamSampai: 2.6 } });
s(7.0, 12.3, 'kamarNikita', NIK, 'cu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'merem' } });
s(12.3, 15.6, 'kamarNikita', NIK, 'hpRekam', { p: { nikita: 'ukulele' }, x: { rekam: true } });
s(15.6, 18.7, 'kamarNikita', NIK, 'mcu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'senyum' } });
s(18.7, 22.2, 'kamarNikita', NIK, 'kucing', { p: { nikita: 'ukulele' } });
// VERSE 22,2–32,3 (sisi kiri layar terbelah): selesai bernyanyi, unggah, matikan lampu, tidur tersenyum
s(22.2, 25.6, 'kamarNikita', NIK, 'mcu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'senang' } });
s(25.6, 28.8, 'kamarNikita', NIK, 'mcu:nikita', { p: { nikita: 'hp' }, e: { nikita: 'senyum' } });
s(28.8, 32.3, 'kamarNikitaGelap', { kasur: 'nikita' }, 'tidur', { p: { nikita: 'tidur' } });
// CHORUS 32,3–56,5: potongan cepat
s(32.3, 35.0, 'kelas', { dudukKiri: 'kharan', dudukKanan: 'kosong' }, 'mcu:kharan', { p: { kharan: 'tengok' }, e: { kharan: 'cemas' }, fix: { pos: [0.65, 2.15, -3.6], look: [0.1, 1.5, -1.45], fov: 42 }, end: { pos: [0.55, 2.1, -3.3], look: [0.1, 1.5, -1.45], fov: 40 } });
s(35.0, 37.6, 'kelas', { dudukKiri: 'kharan', dudukKanan: 'kosong', depanMejaKiri: 'naura' }, 'cu:naura', { p: { naura: 'tanganMeja' }, e: { naura: 'marah', kharan: 'kaget' } });
hp(37.6, 39.0, 'kelas', {}, { jenis: 'menfess', judul: 'menfess.nyuatan', pesan: ['300', 'raka_x: wkwk kasian kucingnya', 'anon.ny: konser buat kucing doang 💀'] });
s(39.0, 42.9, 'kamarNikitaTutup', NIK, 'lebar', { p: { nikita: 'tunduk' }, e: { nikita: 'sedih' }, fix: { pos: [-1.5, 2.1, 0.6], look: [1.2, 1.1, -1.3], fov: 48 }, end: { pos: [-1.9, 2.2, 1.0], look: [1.2, 1.1, -1.3], fov: 50 } });
hp(42.9, 46.1, 'kelas', {}, { jenis: 'menfess', judul: 'menfess.nyuatan', pesan: ['300', 'bimaa: suaranya fals wkwk', 'dw.put: malu2in sekolah', 'xx.ray: hapus aja akunnya', 'tio_: 😂😂😂'] });
s(46.1, 48.8, 'ruangBK', { guru: 'eko', siswaDuduk: 'kharan' }, 'lebar', { p: { eko: 'silang', kharan: 'tunduk' }, e: { eko: 'serius', kharan: 'bersalah' } });
hp(48.8, 52.3, 'kelas', {}, { jenis: 'profil', judul: 'nikita.nyanyi', pesan: ['cover lagu dari kamar'] });
s(52.3, 56.5, 'ruangBK', { guru: 'eko', siswaDuduk: 'kharan' }, 'bkSiswa', { p: { eko: 'silang', kharan: 'tunduk' }, e: { eko: 'serius', kharan: 'bersalah' } });
// BRIDGE 56,5–71,1: tangga belakang, sore
const TG = { bawah: 'nikita', atasDua: 'kharan' };
const TALK = [[58.5, 61.9, 'nikita'], [62.1, 64.9, 'nikita'], [65.1, 67.5, 'kharan']];
s(56.5, 58.4, 'tangga', TG, 'tangga', { e: { nikita: 'sedih', kharan: 'bersalah' }, talk: TALK });
s(58.4, 62.0, 'tangga', TG, 'cu:nikita', { e: { nikita: 'sedih', kharan: 'bersalah' }, talk: TALK });
s(62.0, 65.0, 'tangga', TG, 'cu:nikita', { e: { nikita: 'nangis', kharan: 'bersalah' }, p: { nikita: 'tunduk' }, talk: TALK });
s(65.0, 67.6, 'tangga', TG, 'cu:kharan', { e: { nikita: 'sedih', kharan: 'bersalah' }, talk: TALK });
s(67.6, 71.1, 'tangga', TG, 'lebar', { e: { nikita: 'sedih', kharan: 'bersalah' }, fix: { pos: [-1.0, 1.7, 1.4], look: [-4.5, 1.0, -2.0], fov: 40 }, end: { pos: [-0.2, 2.2, 3.4], look: [-4.5, 1.0, -2.0], fov: 44 } });
// OUTRO 71,1–90: permintaan maaf, seminggu kemudian Nikita bernyanyi lagi, "Nikita sedang mengetik..."
hp(71.1, 73.8, 'kamar', {}, { jenis: 'hitam', judul: 'kharan', pesan: ['Aku yang bikin tangkapan layar soal Nikita.', 'Itu jahat.', 'Aku minta maaf.', '#kirim'] }, { jam: '21.14' });
s(73.8, 77.6, 'kamarNikitaBangun', NIK, 'lebar', { p: { nikita: 'ukulele' }, e: { nikita: 'senyum' }, fix: { pos: [-0.9, 1.6, 1.4], look: [1.1, 0.9, -0.9], fov: 46 }, end: { pos: [-0.5, 1.6, 0.9], look: [1.2, 1.0, -1.0], fov: 42 } });
hp(77.6, 81.2, 'kamar', {}, { jenis: 'video', judul: 'nikita.nyanyi', pesan: ['kharan: Penonton kedua, setelah kucingnya. Bagus banget, Nik!', '~nikita sedang mengetik'] }, { jam: '20.31' });
s(81.2, 84.0, 'kamarNikitaBangun', NIK, 'cu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'senang' } });
s(84.0, 90, 'kamarNikitaBangun', NIK, 'lebar', { p: { nikita: 'ukulele' }, e: { nikita: 'merem' }, fix: { pos: [-0.6, 1.7, 0.6], look: [1.3, 1.1, -1.2], fov: 42 }, end: { pos: [-2.2, 2.4, 2.4], look: [1.2, 1.1, -1.2], fov: 48 } });

// ---------- HUD sinematik
const BAR = () => (H > W ? 150 : 88);
const KARTU = [
  { a: 7.6, b: 12.1, l: ['BAGI SEBAGIAN ORANG, KAMAR ADALAH', 'SATU-SATUNYA TEMPAT AMAN.'] },
  { a: 43.1, b: 46.3, l: ['SATU TANGKAPAN LAYAR.', 'RATUSAN KOMENTAR.'] },
  { a: 84.3, b: 999, l: ['SATU TANGKAPAN LAYAR'], sub: 'Bercanda tidak selalu lucu bagi semua orang.', sub2: 'SEGERA TAYANG' },
];
const DIALOG = [
  [58.5, 61.9, 'NIKITA', '#FFB3C7', '(datar) "Aku nyanyi di kamar karena di situ aku nggak takut."'],
  [62.1, 64.9, 'NIKITA', '#FFB3C7', '"Sekarang di situ pun aku malu."'],
  [65.1, 67.5, 'KHARAN', '#FFD84A', '(pelan) "Nik... aku minta maaf."'],
];
function kartuAlpha(t) { for (const c of KARTU) if (t >= c.a && t < c.b) return [c, ease(seg(t, c.a, c.a + 0.8)) * (1 - ease(seg(t, c.b - 0.6, c.b)))]; return [null, 0]; }
function hudSinema(hud, t) {
  const B = BAR(); hud.fillStyle = '#000'; hud.fillRect(0, 0, W, B); hud.fillRect(0, H - B, W, B);
  for (const [a, b, nm, col, tx] of DIALOG) if (t >= a && t < b) {
    const al = Math.min(1, (t - a) / 0.25, (b - t) / 0.25); hud.save(); hud.globalAlpha = al; hud.textAlign = 'center'; hud.textBaseline = 'middle';
    hud.font = 'italic 600 28px Nunito'; const w = Math.min(W - 80, hud.measureText(tx).width + 40), y = H - B - 54;
    hud.fillStyle = 'rgba(0,0,0,0.55)'; hud.beginPath(); hud.roundRect(W / 2 - w / 2, y - 26, w, 52, 14); hud.fill();
    hud.font = '700 22px Oswald'; const nw = hud.measureText(nm).width + 24; hud.fillStyle = col; hud.beginPath(); hud.roundRect(W / 2 - w / 2 + 10, y - 50, nw, 28, 8); hud.fill();
    hud.fillStyle = '#111'; hud.fillText(nm, W / 2 - w / 2 + 10 + nw / 2, y - 36); hud.fillStyle = '#fff'; hud.font = 'italic 600 28px Nunito'; hud.fillText(tx, W / 2, y + 1); hud.restore();
  }
  const [c, a] = kartuAlpha(t); if (!c || a <= 0) return;
  hud.save(); hud.globalAlpha = a; hud.textAlign = 'center'; hud.textBaseline = 'middle';
  const sc = 1 + (1 - a) * 0.06; hud.translate(W / 2, H / 2 - 30); hud.scale(sc, sc); hud.shadowColor = 'rgba(0,0,0,0.6)'; hud.shadowBlur = 18;
  const fs = c.sub ? 80 : 50; hud.font = `700 ${fs}px Oswald`; hud.fillStyle = '#fff';
  c.l.forEach((s2, i) => hud.fillText(s2, 0, (i - (c.l.length - 1) / 2) * fs * 1.15));
  hud.fillStyle = '#e8913a'; hud.fillRect(-90, (c.l.length / 2) * fs * 1.15 + 6, 180, 5);
  if (c.sub) { hud.font = 'italic 600 32px Nunito'; hud.fillStyle = '#f3ede2'; hud.fillText(c.sub, 0, (c.l.length / 2) * fs * 1.15 + 56); }
  if (c.sub2) { const a2 = ease(seg(t, c.a + 1.6, c.a + 2.6)); hud.globalAlpha = a * a2; hud.font = '700 34px Oswald'; hud.fillStyle = '#f2c230'; hud.fillText(c.sub2, 0, (c.l.length / 2) * fs * 1.15 + 120); }
  hud.restore();
}

// layar ponsel yang sedang merekam (di atas tumpukan buku)
function gambarRekam(S, t) {
  const hp = S.scene.getObjectByName('hpRekam'); if (!hp) return;
  hp.draw((c) => { c.fillStyle = '#000'; c.fillRect(0, 0, 540, 1080); videoNikita(c, 0, 120, 540, 840, t, { kucing: true });
    c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, 540, 120); c.fillRect(0, 960, 540, 120);
    const rec = t >= 13.2 || t < 12.3; c.fillStyle = '#fff'; c.font = '700 30px Nunito'; c.textAlign = 'center';
    const dt = Math.max(0, t - 13.2); if (rec) c.fillText(`00:${String(Math.floor(dt) % 60).padStart(2, '0')}`, 270, 80);
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(270, 1020, 44, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#ff3b30'; if (rec) { c.beginPath(); c.roundRect(248, 998, 44, 44, 8); c.fill(); if (Math.floor(t * 2) % 2) { c.beginPath(); c.arc(200, 70, 12, 0, Math.PI * 2); c.fill(); } } else { c.beginPath(); c.arc(270, 1020, 34, 0, Math.PI * 2); c.fill(); } });
}

// ---------- bungkus autoShot
export const shots = D.map((d) => {
  const sh = autoShot(d);
  return { t0: d.t0, t1: d.t1, build(S) {
    const up = sh.build(S) || (() => {});
    return (lt, k, t, hud) => {
      gambarRekam(S, t);
      let g = up(lt, k, t, hud) || 'hangat';
      if (W > H) { S.cam.fov *= 1.12; S.cam.updateProjectionMatrix(); }
      hudSinema(hud, t);
      const [, a] = kartuAlpha(t); if (a > 0) g = mixGrade(g, { overlayColor: [0, 0, 0], overlayAmt: 0.5, blur: 2.5 }, a);
      if (d.hitamSampai && t < d.hitamSampai) g = mixGrade(g, { overlayColor: [0, 0, 0], overlayAmt: 1 }, 1 - ease(seg(t, d.hitamSampai - 1.4, d.hitamSampai)));
      if (t > duration - 1.8) g = mixGrade(g, { overlayColor: [0, 0, 0], overlayAmt: 1 }, ease(seg(t, duration - 1.8, duration - 0.2)));
      return g;
    };
  } };
});
export const meta = { title: ['SATU TANGKAPAN', 'LAYAR'] };
