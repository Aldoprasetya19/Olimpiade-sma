// Sisi kanan layar terbelah MV "Satu Nama di Daftar Penonton" (102,6–115,3): kamar malam, angka penonton naik melewati seratus, satu baris teratas kosong.
import { autoShot } from '../lib/auto.js';
import { W, H } from '../lib/core.js';
export const duration = 115.3;
const base = { expr: {}, pose: {}, acts: [], hold: {}, talk: [] };
const D = [
  { ...base, t0: 0, t1: 106.0, loc: 'kamarHujan', cast: {}, cam: 'hp', jam: '23.10', phone: { jenis: 'penonton', judul: 'aldo.p', pesan: ['92', '99', '#kosong'] } },
  { ...base, t0: 106.0, t1: 110.4, loc: 'kamarHujan', cast: { pinggirKasur: 'aldo' }, cam: 'cu:aldo', pose: { aldo: 'hp' }, expr: { aldo: 'sedih' } },
  { ...base, t0: 110.4, t1: 115.3, loc: 'kamarHujan', cast: {}, cam: 'hp', jam: '23.14', phone: { jenis: 'penonton', judul: 'aldo.p', pesan: ['99', '104', '#kosong'] } },
];
const BAR = () => (H > W ? 150 : 88);
export const shots = D.map((d) => { const sh = autoShot(d); return { t0: d.t0, t1: d.t1, build(S) { const up = sh.build(S) || (() => {});
  return (lt, k, t, hud) => { const g = up(lt, k, t, hud) || 'malam'; if (W > H) { S.cam.fov *= 1.12; S.cam.updateProjectionMatrix(); } const B = BAR(); hud.fillStyle = '#000'; hud.fillRect(0, 0, W, B); hud.fillRect(0, H - B, W, B); return g; }; } }; });
export const meta = { title: ['', ''] };
