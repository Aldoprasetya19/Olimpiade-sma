// Music video "Satu Nama di Daftar Penonton" (acoustic bedroom pop, vokal Aldo) — lagu 182 dtk, landscape (LAND=1).
// Layar terbelah 102,6–115,3: episode ini = kiri (balkon senja), mvk = kanan (kamar, angka penonton naik). Digabung di produksi/mv_satu_nama/buat_mv.py.
import * as THREE from 'three';
import { autoShot } from '../lib/auto.js';
import { ease, seg, mixGrade, W, H } from '../lib/core.js';

export const duration = 186;
const D = [];
function s(t0, t1, loc, cast, cam, o = {}) { D.push({ t0, t1, loc, cast, cam, expr: o.e || {}, pose: o.p || {}, acts: o.a || [], hold: {}, talk: [], camFix: o.fix, camEnd: o.end, grade: o.grade, holo: o.holo, ...(o.x || {}) }); }
function hp(t0, t1, loc, phone, o = {}) { D.push({ t0, t1, loc, cast: {}, cam: 'hp', expr: {}, pose: {}, talk: [], acts: [], hold: {}, jam: o.jam, phone }); }
const A = { pinggirKasur: 'aldo' }, KOR = { kiri: 'misteri', kanan: 'aldo' };

// INTRO & VERSE 1 (0–39,3): malam hujan, unggah senja, notifikasi
s(0, 6.4, 'kamarHujan', A, 'jendela', { p: { aldo: 'hp' }, end: { pos: [-2.6, 2.15, 0.1], look: [-4.45, 2.3, -1.0], fov: 42 }, x: { hitamSampai: 2.4 } });
s(6.4, 12.9, 'kamarHujan', A, 'lebar', { p: { aldo: 'hp' }, e: { aldo: 'ngantuk' }, fix: { pos: [-1.2, 2.2, 1.6], look: [1.4, 1.2, -1.3], fov: 46 }, end: { pos: [-0.6, 2.0, 1.0], look: [1.45, 1.3, -1.3], fov: 42 } });
s(12.9, 16.2, 'kamarHujan', A, 'cu:aldo', { p: { aldo: 'hp' }, e: { aldo: 'ngantuk' } });
s(16.2, 19.3, 'kamarHujan', A, 'jendela', { p: { aldo: 'hp' } });
hp(19.3, 22.4, 'kamarHujan', { jenis: 'unggah', judul: 'aldo.p', pesan: ['Hari ini panjang. Untung langitnya masih mau pelan-pelan.'] }, { jam: '21.40' });
hp(22.4, 25.9, 'kamarHujan', { jenis: 'storyLagu', judul: 'aldo.p', pesan: ['Pelan', 'potongan lagu akustik', 'hari yang panjang'] }, { jam: '21.41' });
hp(25.9, 29.9, 'kamarHujan', { jenis: 'notif', judul: 'Instagram', pesan: ['gelly melihat story kamu', 'stefan melihat story kamu', 'nava melihat story kamu'] }, { jam: '21.43' });
hp(29.9, 33.6, 'kamarHujan', { jenis: 'chat', grup: true, judul: 'Pesan', pesan: ['Gelly: 😂😂😂', 'Stefan: aman, Do?', 'Nava: capek banget kayaknya hari ini'] }, { jam: '21.47' });
s(33.6, 36.3, 'kamarHujan', A, 'cu:aldo', { p: { aldo: 'hp' }, e: { aldo: 'fokus' } });
hp(36.3, 39.3, 'kamarHujan', { jenis: 'penonton', judul: 'aldo.p', pesan: ['5', '24', 'gelly', 'stefan', 'nava', 'kak.dika', 'justin'] }, { jam: '21.52' });
// PRE-CHORUS 1 (39,3–51,2): menyegarkan berkali-kali
hp(39.3, 42.8, 'kamarHujan', { jenis: 'penonton', judul: 'aldo.p', pesan: ['24', '61'] }, { jam: '22.05' });
s(42.8, 45.9, 'kamarHujan', A, 'cu:aldo', { p: { aldo: 'hp' }, e: { aldo: 'cemas' } });
hp(45.9, 49.2, 'kamarHujan', { jenis: 'penonton', judul: 'aldo.p', pesan: ['61', '84'] }, { jam: '22.14' });
s(49.2, 51.2, 'kamarHujan', A, 'cu:aldo', { p: { aldo: 'hp' }, e: { aldo: 'cemas' } });
// CHORUS 1 (51,2–77,3): seratus nama yang sunyi — hologram notifikasi, kamera menjauh
s(51.2, 57.6, 'kamarHujan', A, 'lebar', { holo: true, p: { aldo: 'hp' }, e: { aldo: 'netral' }, fix: { pos: [0.3, 1.85, -1.05], look: [1.5, 1.7, -1.3], fov: 44 }, end: { pos: [-1.6, 2.2, 0.0], look: [1.4, 1.6, -1.3], fov: 50 } });
s(57.6, 64.1, 'kamarHujan', A, 'cu:aldo', { holo: true, p: { aldo: 'hp' }, e: { aldo: 'netral' } });
hp(64.1, 70.0, 'kamarHujan', { jenis: 'storyLagu', judul: 'aldo.p', pesan: ['Pelan', 'potongan lagu akustik', 'hari yang panjang'] }, { jam: '22.30' });
s(70.0, 77.3, 'kamarHujan', A, 'lebar', { holo: true, p: { aldo: 'hp' }, e: { aldo: 'sedih' }, fix: { pos: [-1.6, 2.2, 0.0], look: [1.4, 1.6, -1.3], fov: 50 }, end: { pos: [-3.2, 2.9, 2.2], look: [1.3, 1.4, -1.3], fov: 54 } });
// VERSE 2 (77,3–102,6): kilas balik senyum di ujung koridor, lalu kembali ke malam
s(77.3, 80.3, 'lorong11', KOR, 'cu:misteri', { grade: 'senja', e: { misteri: 'senyum', aldo: 'senyum' } });
s(80.3, 83.1, 'lorong11', KOR, 'cu:aldo', { grade: 'senja', e: { aldo: 'senyum' } });
s(83.1, 86.8, 'lorong11', KOR, 'lebar', { grade: 'senja', e: { misteri: 'senyum', aldo: 'senyum' }, a: [{ who: 'misteri', a: 'pergi', t: 84.2, dur: 2.6 }] });
s(86.8, 89.9, 'lorong11', { kanan: 'aldo' }, 'mcu:aldo', { grade: 'senja', e: { aldo: 'senang' } });
hp(89.9, 93.1, 'kamarHujan', { jenis: 'chat', grup: true, judul: 'Pesan', pesan: ['Gelly: Do, kenapa?', 'Stefan: tumben story-nya galau', 'Nava: aman kan, Do?'] }, { jam: '22.48' });
s(93.1, 96.5, 'kamarHujan', A, 'cu:aldo', { p: { aldo: 'hp' }, e: { aldo: 'sedih' } });
s(96.5, 99.2, 'kamarHujan', A, 'mcu:aldo', { p: { aldo: 'tunduk' }, e: { aldo: 'sedih' } });
s(99.2, 102.6, 'kamarHujan', A, 'jendela', {});
// CHORUS 2 (102,6–127,9): menyapa tanpa suara — kiri balkon senja (kanan di mvk), lalu bergantian
s(102.6, 106.0, 'balkon', { tepi: 'aldo' }, 'lebar', { p: { aldo: 'hpAngkat' }, e: { aldo: 'senyum' }, fix: { pos: [1.4, 2.25, 1.0], look: [-0.7, 1.7, -4], fov: 48 }, end: { pos: [1.2, 2.3, 0.7], look: [-0.7, 1.8, -4], fov: 46 } });
s(106.0, 108.9, 'balkon', { tepi: 'aldo' }, 'cu:aldo', { p: { aldo: 'hpAngkat' }, e: { aldo: 'senyum' } });
s(108.9, 115.3, 'balkon', { tepi: 'aldo' }, 'lebar', { p: { aldo: 'hpAngkat' }, e: { aldo: 'sedih' }, fix: { pos: [-1.0, 1.7, -2.6], look: [0, 1.75, -0.7], fov: 44 }, end: { pos: [-0.7, 1.75, -2.2], look: [0, 1.75, -0.7], fov: 40 } });
s(115.3, 121.3, 'balkon', { tepi: 'aldo' }, 'lebar', { e: { aldo: 'sedih' }, fix: { pos: [1.4, 1.9, 1.6], look: [-0.5, 1.8, -5], fov: 50 }, end: { pos: [1.0, 2.1, 2.2], look: [-0.5, 2.0, -6], fov: 54 } });
hp(121.3, 123.6, 'kamarHujan', { jenis: 'penonton', judul: 'aldo.p', pesan: ['100', '108', '#kosong'] }, { jam: '23.20' });
s(123.6, 127.9, 'kamarHujan', A, 'cu:aldo', { p: { aldo: 'hela' }, e: { aldo: 'sedih' } });
// BRIDGE (127,9–144,4): mengunci layar perlahan
s(127.9, 132.1, 'kamarHujan', A, 'cu:aldo', { p: { aldo: 'hp' }, e: { aldo: 'sedih' } });
s(132.1, 136.4, 'lorong11', { kiri: 'misteri' }, 'cu:misteri', { grade: 'senja', e: { misteri: 'senyum' } });
hp(136.4, 138.2, 'kamarHujan', { jenis: 'kunci', judul: 'aldo.p', pesan: [] }, { jam: '23.52' });
s(138.2, 141.2, 'kamarHujan', A, 'mcu:aldo', { p: { aldo: 'kunciHp' }, e: { aldo: 'lega' } });
s(141.2, 144.4, 'kamarReda', A, 'mejaKamar', {});
// FINAL CHORUS & OUTRO (144,4–186): hujan reda, ketenangan baru
s(144.4, 147.2, 'kamarReda', { diJendela: 'aldo' }, 'lebar', { e: { aldo: 'netral' }, fix: { pos: [0.8, 2.1, 1.6], look: [-3.3, 1.5, -1.0], fov: 50 }, a: [{ who: 'aldo', a: 'jalan', t: 144.5, dur: 2.6 }] });
s(147.2, 152.9, 'kamarReda', { diJendela: 'aldo' }, 'wajahJendela', { e: { aldo: 'lega' }, end: { pos: [-4.3, 1.98, 0.6], look: [-3.55, 1.84, -0.95], fov: 40 } });
s(152.9, 156.5, 'kamarReda', {}, 'jendela', {});
s(156.5, 159.7, 'kamarReda', { diJendela: 'aldo' }, 'wajahJendela', { e: { aldo: 'senyum' } });
s(159.7, 166.3, 'kamarReda', { diJendela: 'aldo' }, 'lebar', { e: { aldo: 'senyum' }, fix: { pos: [0.6, 1.9, 0.4], look: [-1.2, 1.0, -3.1], fov: 48 }, end: { pos: [0.2, 2.0, 0.4], look: [-3.6, 1.9, -1.0], fov: 46 } });
s(166.3, 170.1, 'kamarReda', { diJendela: 'aldo' }, 'bukaJendela', { p: { aldo: 'bukaJendela' }, e: { aldo: 'lega' } });
s(170.1, 172.8, 'kamarRedaBuka', { diJendela: 'aldo' }, 'mejaKamar', {});
s(172.8, 186, 'kamarRedaBuka', { diJendela: 'aldo' }, 'lebar', { e: { aldo: 'senyum' }, fix: { pos: [-1.6, 1.95, 0.9], look: [-3.5, 1.8, -1.0], fov: 44 }, end: { pos: [1.4, 2.6, 2.6], look: [-3.0, 1.6, -1.2], fov: 52 } });

// ---------- HUD sinematik
const BAR = () => (H > W ? 150 : 88);
const KARTU = [
  { a: 2.6, b: 9.2, l: ['SATU NAMA DI DAFTAR PENONTON'], sub: 'Music Video' },
  { a: 180.0, b: 999, l: ['SATU NAMA DI DAFTAR PENONTON'], sub: 'Hanya satu yang harus kulepaskan.' },
];
const DIALOG = [];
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

// hologram notifikasi melayang mengelilingi Aldo (chorus)
function pasangHolo(S) {
  const g = new THREE.Group(); g.name = 'holo'; const C = [1.5, 1.6, -1.3];
  const isi = ['gelly melihat story kamu', 'stefan melihat story kamu', 'nava melihat story kamu', 'kak.dika melihat story kamu', 'justin melihat story kamu', '😂😂😂', '❤ 12', '👁 100 penonton', 'raka_x melihat story kamu', '"aman, Do?"', '🔥', 'misel.s melihat story kamu', '"capek ya?"', '👁 87', 'aulia_ menyukai', '🤣', 'gabriel melihat story kamu', '❤', 'septi.r melihat story kamu', '"kenapa, Do?"'];
  isi.forEach((tx, i) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d');
    x.fillStyle = 'rgba(150,200,255,0.30)'; x.beginPath(); x.roundRect(4, 4, 504, 120, 30); x.fill(); x.strokeStyle = 'rgba(200,230,255,0.9)'; x.lineWidth = 4; x.stroke();
    x.fillStyle = ['#e06666', '#27ae60', '#e67e22', '#2d7dd2', '#9b59b6'][i % 5]; x.beginPath(); x.arc(64, 64, 38, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#eaf4ff'; x.font = '700 40px Nunito, sans-serif'; x.textBaseline = 'middle'; x.fillText(tx, 118, 66, 380);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.18), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
    const a = i * 2.399, r = 1.0 + (i % 4) * 0.28, y = 0.9 + (i % 6) * 0.32; m.position.set(C[0] + Math.cos(a) * r - 0.4, y, C[2] + Math.sin(a) * r); m.userData = { y, ph: i * 0.7 }; g.add(m); });
  S.scene.add(g); return g;
}

// ---------- bungkus autoShot
export const shots = D.map((d) => {
  const sh = autoShot(d);
  return { t0: d.t0, t1: d.t1, build(S) {
    const up = sh.build(S) || (() => {}); const holo = d.holo ? pasangHolo(S) : null;
    return (lt, k, t, hud) => {
      let g = up(lt, k, t, hud) || 'hangat';
      if (holo) holo.children.forEach((m) => { m.position.y = m.userData.y + Math.sin(t * 0.8 + m.userData.ph) * 0.06; m.lookAt(S.cam.position); m.material.opacity = 0.75 * Math.min(1, (t - d.t0) / 0.8); });
      if (W > H) { S.cam.fov *= 1.12; S.cam.updateProjectionMatrix(); }
      hudSinema(hud, t);
      const [, a] = kartuAlpha(t); if (a > 0) g = mixGrade(g, { overlayColor: [0, 0, 0], overlayAmt: 0.5, blur: 2.5 }, a);
      if (d.hitamSampai && t < d.hitamSampai) g = mixGrade(g, { overlayColor: [0, 0, 0], overlayAmt: 1 }, 1 - ease(seg(t, d.hitamSampai - 1.4, d.hitamSampai)));
      if (t > duration - 2.2) g = mixGrade(g, { overlayColor: [0, 0, 0], overlayAmt: 1 }, ease(seg(t, duration - 1.8, duration - 0.2)));
      return g;
    };
  } };
});
export const meta = { title: ['SATU NAMA', 'PENONTON'] };
