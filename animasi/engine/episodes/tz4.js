// Full trailer "SATU TANGKAPAN LAYAR" (± 3 menit) — lagu "Ponsel di Atas Buku" utuh (181,6 dtk), landscape (LAND=1).
// Adegan diselaraskan dengan waktu lirik asli; dialog tampil sebagai teks bernama (lagu tidak memuat suara dialog).
import { autoShot } from '../lib/auto.js';
import { ease, seg, mixGrade, W, H } from '../lib/core.js';
import { videoNikita } from '../lib/igui.js';

export const duration = 186;
const D = [];
function s(t0, t1, loc, cast, cam, o = {}) { D.push({ t0, t1, loc, cast, cam, expr: o.e || {}, pose: o.p || {}, acts: o.a || [], hold: {}, talk: o.talk || TALK, camFix: o.fix, camEnd: o.end, sepi: o.sepi, ...(o.x || {}) }); }
function hp(t0, t1, loc, cast, phone, o = {}) { D.push({ t0, t1, loc, cast, cam: 'hp', expr: {}, pose: o.p || {}, talk: [], acts: [], hold: {}, jam: o.jam, phone }); }
const NIK = { pinggirKasur: 'nikita' }, KH = { kasur: 'kharan' };
const TALK = [[49.3, 51.0, 'naura'], [57.5, 59.6, 'justin'], [67.3, 70.5, 'eko'], [98.2, 101.6, 'nikita'], [101.8, 104.6, 'kharan'], [108.3, 111.6, 'nikita'], [111.8, 114.9, 'nikita']];
const MENFESS = ['300', 'raka_x: wkwk kasian kucingnya', 'anon.ny: konser buat kucing doang 💀', 'bimaa: suaranya fals wkwk', 'dw.put: malu2in sekolah', 'xx.ray: hapus aja akunnya'];

// PEMBUKA 0–35: ruang aman — bernyanyi, ponsel di atas buku, kucing, unggah, tidur
s(0, 6.4, 'kamarNikita', NIK, 'lebar', { p: { nikita: 'ukulele' }, e: { nikita: 'merem' }, fix: { pos: [-1.3, 1.9, 0.9], look: [1.2, 1.15, -1.2], fov: 46 }, end: { pos: [-0.8, 1.85, 0.5], look: [1.3, 1.2, -1.25], fov: 43 }, x: { hitamSampai: 2.8 } });
s(6.4, 12.3, 'kamarNikita', NIK, 'cu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'merem' } });
s(12.3, 15.6, 'kamarNikita', NIK, 'hpRekam', { p: { nikita: 'ukulele' } });
s(15.6, 18.7, 'kamarNikita', NIK, 'mcu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'senyum' } });
s(18.7, 22.2, 'kamarNikita', NIK, 'kucing', { p: { nikita: 'ukulele' } });
s(22.2, 25.6, 'kamarNikita', NIK, 'cu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'senang' } });
s(25.6, 28.3, 'kamarNikita', NIK, 'lebar', { p: { nikita: 'ukulele' }, e: { nikita: 'merem' }, fix: { pos: [-0.4, 1.5, 1.6], look: [1.3, 1.1, -1.2], fov: 40 }, end: { pos: [-0.1, 1.5, 1.2], look: [1.3, 1.1, -1.2], fov: 38 } });
s(28.3, 32.1, 'kamarNikita', NIK, 'mcu:nikita', { p: { nikita: 'hp' }, e: { nikita: 'senyum' } });
s(32.1, 35.3, 'kamarNikitaGelap', { kasur: 'nikita' }, 'tidur', { p: { nikita: 'tidur' } });
// PEMICU 35,3–51: kamar gelap Kharan, tangkapan layar, grup meledak, pagi yang meledak, Naura
s(35.3, 39.0, 'kamar', KH, 'rebah', { p: { kharan: 'rebahHp' }, e: { kharan: 'senyum' } });
hp(39.0, 41.4, 'kamar', KH, { jenis: 'story', judul: 'nikita.nyanyi', pesan: ['#jepret', 'Haha, konser tunggal.', 'Penonton: kucingnya doang.'] }, { jam: '22.00' });
hp(41.4, 43.6, 'kamar', KH, { jenis: 'chat', grup: true, judul: '10 Gabut 🤡', pesan: ['> 📷 Foto: Haha, konser tunggal. Penonton: kucingnya doang.', 'Raka: WKWKWKWK', 'Tio: 😂😂😂', 'Justin: 🤣🤣', 'Sisil: jahat banget, tapi lucu 😭'] }, { jam: '22.01' });
hp(43.6, 45.6, 'kelas', {}, { jenis: 'notif', judul: 'menfess.nyuatan', pesan: ['menandai kamu di sebuah postingan', '120 orang menyukai postingan', '58 komentar baru'] }, { jam: '06.48' });
hp(45.6, 47.5, 'kelas', {}, { jenis: 'menfess', judul: 'menfess.nyuatan', pesan: MENFESS.slice(0, 3) });
s(47.5, 49.2, 'kelas', { dudukKiri: 'kharan', dudukKanan: 'kosong' }, 'mcu:kharan', { p: { kharan: 'tengok' }, e: { kharan: 'cemas' }, fix: { pos: [0.65, 2.15, -3.6], look: [0.1, 1.5, -1.45], fov: 42 }, end: { pos: [0.55, 2.1, -3.3], look: [0.1, 1.5, -1.45], fov: 40 } });
s(49.2, 51.1, 'kelas', { dudukKiri: 'kharan', dudukKanan: 'kosong', depanMejaKiri: 'naura' }, 'cu:naura', { p: { naura: 'tanganMeja' }, e: { naura: 'marah', kharan: 'kaget' } });
// KONFLIK 51,1–75,6: jejak digital, pengeras suara, ruang BK, jendela ditutup
const LR = { kiri: 'naura', kanan: 'kharan', samping: 'justin' };
s(51.1, 54.7, 'lorong10', LR, 'lebar', { p: { naura: 'sodorHp', justin: 'saku', kharan: 'bela' }, e: { naura: 'marah', kharan: 'cemas', justin: 'kecewa' } });
hp(54.7, 57.4, 'lorong10', {}, { jenis: 'menfess', judul: 'menfess.nyuatan', pesan: ['300', ...MENFESS.slice(3), 'tio_: 😂😂😂'] });
s(57.4, 59.6, 'lorong10', LR, 'cu:justin', { p: { justin: 'saku', naura: 'silang' }, e: { justin: 'kecewa', kharan: 'bersalah', naura: 'marah' } });
hp(59.6, 61.3, 'lorong10', {}, { jenis: 'profil', judul: 'nikita.nyanyi', pesan: ['cover lagu dari kamar'] });
s(61.3, 63.0, 'lorong10', { dinding: 'kharan' }, 'toa', {});
s(63.0, 64.5, 'lorong10', { dinding: 'kharan' }, 'cu:kharan', { p: { kharan: 'hp' }, e: { kharan: 'kaget' } });
s(64.5, 67.2, 'ruangBK', { guru: 'eko', siswaDuduk: 'kharan' }, 'mejaBK', { p: { eko: 'silang', kharan: 'tunduk' } });
s(67.2, 70.6, 'ruangBK', { guru: 'eko', siswaDuduk: 'kharan' }, 'cu:eko', { p: { eko: 'silang', kharan: 'tunduk' }, e: { eko: 'serius', kharan: 'bersalah' } });
s(70.6, 75.6, 'kamarNikitaTutup', NIK, 'lebar', { p: { nikita: 'tunduk' }, e: { nikita: 'sedih' }, fix: { pos: [-1.5, 2.1, 0.6], look: [1.2, 1.1, -1.3], fov: 48 }, end: { pos: [-1.9, 2.2, 1.0], look: [1.2, 1.1, -1.3], fov: 50 } });
// TITIK TERENDAH 75,6–115: dua hari, ukulele dipindah, tangga belakang
s(75.6, 79.0, 'kamarNikitaTutup', NIK, 'lebar', { p: { nikita: 'tunduk' }, e: { nikita: 'sedih' }, fix: { pos: [-1.0, 2.0, 1.8], look: [-4.3, 2.2, -1.0], fov: 46 }, end: { pos: [-1.4, 2.0, 1.4], look: [-4.3, 2.2, -1.0], fov: 42 } });
s(79.0, 82.4, 'kamarNikitaTutup', NIK, 'mcu:nikita', { p: { nikita: 'hp' }, e: { nikita: 'sedih' } });
s(82.4, 85.1, 'kamarNikitaTutup', NIK, 'ukuleleSudut', {});
s(85.1, 88.8, 'kamarNikitaTutup', NIK, 'cu:nikita', { p: { nikita: 'tunduk' }, e: { nikita: 'nangis' } });
s(88.8, 91.7, 'tangga', { lorong: 'kharan' }, 'lebar', { e: { kharan: 'sedih' }, a: [{ who: 'kharan', a: 'jalan', t: 88.9, dur: 2.6 }] });
s(91.7, 94.9, 'tangga', { bawah: 'nikita' }, 'tangga', { e: { nikita: 'sedih' } });
s(94.9, 98.1, 'tangga', { bawah: 'nikita', tengah: 'kharan' }, 'tangga', { e: { nikita: 'sedih', kharan: 'kaget' } });
s(98.1, 101.7, 'tangga', { bawah: 'nikita', tengah: 'kharan' }, 'cu:nikita', { e: { nikita: 'netral', kharan: 'cemas' } });
const TG = { bawah: 'nikita', atasDua: 'kharan' };
s(101.7, 104.7, 'tangga', TG, 'cu:kharan', { e: { nikita: 'sedih', kharan: 'bersalah' } });
s(104.7, 108.2, 'tangga', TG, 'cu:nikita', { p: { nikita: 'tunduk' }, e: { nikita: 'sedih', kharan: 'bersalah' } });
s(108.2, 111.7, 'tangga', TG, 'cu:nikita', { e: { nikita: 'sedih', kharan: 'bersalah' } });
s(111.7, 115.1, 'tangga', TG, 'cu:nikita', { p: { nikita: 'tunduk' }, e: { nikita: 'nangis', kharan: 'bersalah' } });
// PENEBUSAN 115–138,5: tangga, pesan ke admin, story hitam, Nikita membaca
s(115.1, 118.9, 'tangga', TG, 'lebar', { e: { nikita: 'sedih', kharan: 'bersalah' }, fix: { pos: [-1.0, 1.7, 1.4], look: [-4.5, 1.0, -2.0], fov: 40 }, end: { pos: [-0.2, 2.2, 3.4], look: [-4.5, 1.0, -2.0], fov: 44 } });
s(118.9, 121.7, 'kamar', { pinggirKasur: 'kharan' }, 'mcu:kharan', { p: { kharan: 'hp' }, e: { kharan: 'serius' } });
hp(121.7, 125.3, 'kamar', {}, { jenis: 'chat', judul: 'menfess.nyuatan', pesan: ['> Min, tolong hapus postingan soal Nikita.', '> Itu salahku. Dia nggak pantas digituin.', '# Postingan telah dihapus'] }, { jam: '21.10' });
hp(125.3, 128.3, 'kamar', {}, { jenis: 'hitam', judul: 'kharan', pesan: ['>Aku yang bikin tangkapan layar soal Nikita.', '>Itu jahat.'] }, { jam: '21.14' });
hp(128.3, 131.2, 'kamar', {}, { jenis: 'hitam', judul: 'kharan', pesan: ['Aku yang bikin tangkapan layar soal Nikita.', 'Itu jahat.', 'Aku minta maaf.', '#kirim'] }, { jam: '21.15' });
s(131.2, 134.6, 'kamar', { pinggirKasur: 'kharan' }, 'cu:kharan', { p: { kharan: 'hp' }, e: { kharan: 'lega' } });
s(134.6, 138.5, 'kamarNikitaTutup', NIK, 'mcu:nikita', { p: { nikita: 'hp' }, e: { nikita: 'netral' } });
// PEMULIHAN 138,5–149,3: membaca pengakuan, mengambil ukulele, berhenti, mencoba lagi, kucing mendekat
s(138.5, 140.5, 'kamarNikitaTutup', NIK, 'cu:nikita', { p: { nikita: 'hp' }, e: { nikita: 'sedih' } });
s(140.5, 142.1, 'kamarNikitaGelap', NIK, 'mcu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'cemas' } });
s(142.1, 143.9, 'kamarNikitaGelap', NIK, 'cu:nikita', { p: { nikita: 'tunduk' }, e: { nikita: 'sedih' } });
s(143.9, 145.3, 'kamarNikita', NIK, 'mcu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'senyum' } });
s(145.3, 147.0, 'kamarNikitaBangun', NIK, 'kucing', { p: { nikita: 'ukulele' } });
s(147.0, 149.3, 'kamarNikitaBangun', NIK, 'cu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'senang' } });
// PENONTON KEDUA 149,3–186
s(149.3, 152.7, 'kamarNikitaBangun', NIK, 'lebar', { p: { nikita: 'ukulele' }, e: { nikita: 'senyum' }, fix: { pos: [-0.9, 1.6, 1.4], look: [1.1, 0.9, -0.9], fov: 46 }, end: { pos: [-0.5, 1.6, 0.9], look: [1.2, 1.0, -1.0], fov: 42 } });
s(152.7, 155.0, 'kamarNikitaBangun', NIK, 'hpRekam', { p: { nikita: 'ukulele' } });
hp(155.0, 156.1, 'kamar', KH, { jenis: 'video', judul: 'nikita.nyanyi', pesan: [] }, { jam: '20.30' });
s(156.1, 158.7, 'kamar', KH, 'rebah', { p: { kharan: 'rebahHp' }, e: { kharan: 'cemas' } });
hp(158.7, 161.3, 'kamar', KH, { jenis: 'video', judul: 'nikita.nyanyi', pesan: ['>kharan: Penonton kedua, setelah kucingnya. Bagus banget, Nik!'] }, { jam: '20.31' });
s(161.3, 165.9, 'kamarNikitaBangun', NIK, 'cu:nikita', { p: { nikita: 'hp' }, e: { nikita: 'senyum' } });
s(165.9, 169.1, 'kamarNikita', NIK, 'kucing', { p: { nikita: 'ukulele' } });
s(169.1, 172.1, 'kamarNikita', NIK, 'cu:nikita', { p: { nikita: 'ukulele' }, e: { nikita: 'merem' } });
hp(172.1, 175.7, 'kamar', KH, { jenis: 'video', judul: 'nikita.nyanyi', pesan: ['kharan: Penonton kedua, setelah kucingnya. Bagus banget, Nik!', '~nikita sedang mengetik'] }, { jam: '20.33' });
s(175.7, 179.4, 'kamar', KH, 'rebah', { p: { kharan: 'rebahHp' }, e: { kharan: 'lega' } });
s(179.4, 186, 'kamarNikita', NIK, 'lebar', { p: { nikita: 'ukulele' }, e: { nikita: 'merem' }, fix: { pos: [-0.6, 1.7, 0.6], look: [1.3, 1.1, -1.2], fov: 42 }, end: { pos: [-2.2, 2.4, 2.4], look: [1.2, 1.1, -1.2], fov: 48 } });

// ---------- HUD sinematik
const BAR = () => (H > W ? 150 : 88);
const KARTU = [
  { a: 6.4, b: 12.0, l: ['BAGI SEBAGIAN ORANG, KAMAR ADALAH', 'TEMPAT PALING AMAN.'] },
  { a: 145.4, b: 150.8, l: ['SATU TANGKAPAN LAYAR BISA MERUNTUHKAN.', 'SATU KEBERANIAN BISA MEMULIHKAN.'] },
  { a: 179.4, b: 999, l: ['SATU TANGKAPAN LAYAR'], sub: 'Bercanda tidak selalu lucu bagi semua orang.' },
];
const DIALOG = [
  [41.5, 43.6, 'SISIL', '#FFB07C', '"Jahat banget, tapi lucu 😭"'],
  [49.3, 51.0, 'NAURA', '#A8D8F8', '(dingin) "Kharan. Ikut aku. Sekarang."'],
  [57.5, 59.6, 'JUSTIN', '#8FE3D8', '(pelan) "Tapi yang nulis kamu, Ran."'],
  [61.4, 64.3, 'PENGERAS SUARA', '#FFD84A', '"Kharan, kelas sepuluh. Harap segera ke ruang BK."'],
  [67.3, 70.5, 'PAK EKO', '#C7A4FF', '"Kamu mau minta maaf, atau mau menunggu sampai semua orang lupa?"'],
  [98.2, 101.6, 'NIKITA', '#FFB3C7', '(datar) "Aku sudah bilang ke Mama. Aku mau pindah sekolah."'],
  [101.8, 104.6, 'KHARAN', '#FFD84A', '(cepat) "Jangan. Nik... aku minta maaf."'],
  [108.3, 111.6, 'NIKITA', '#FFB3C7', '(lirih) "Aku nyanyi di kamar karena di situ aku nggak takut."'],
  [111.8, 114.9, 'NIKITA', '#FFB3C7', '"Sekarang di situ pun aku malu."'],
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
  const fs = c.sub ? 80 : (c.l[0].length > 30 ? 42 : 50); hud.font = `700 ${fs}px Oswald`; hud.fillStyle = '#fff';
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
    const rec = !(t >= 12.3 && t < 13.2) && !(t >= 152.7 && t < 153.5); c.fillStyle = '#fff'; c.font = '700 30px Nunito'; c.textAlign = 'center';
    const dt = Math.max(0, t - (t > 150 ? 153.5 : 13.2)); if (rec) c.fillText(`00:${String(Math.floor(dt) % 60).padStart(2, '0')}`, 270, 80);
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
