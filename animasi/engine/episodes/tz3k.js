// Sisi kanan layar terbelah teaser "SATU TANGKAPAN LAYAR" (22,2–32,3): kamar gelap Kharan, tangkapan layar, grup meledak.
import { autoShot } from '../lib/auto.js';
import { W, H } from '../lib/core.js';
export const duration = 32.3;
const D = [];
const K = { kasur: 'kharan' };
const base = { expr: {}, pose: {}, acts: [], hold: {}, talk: [] };
D.push({ ...base, t0: 0, t1: 25.6, loc: 'kamar', cast: K, cam: 'rebah', pose: { kharan: 'rebahHp' }, expr: { kharan: 'netral' } });
D.push({ ...base, t0: 25.6, t1: 27.9, loc: 'kamar', cast: K, cam: 'rebah', pose: { kharan: 'rebahHp' }, expr: { kharan: 'senang' } });
D.push({ ...base, t0: 27.9, t1: 30.2, loc: 'kamar', cast: K, cam: 'hp', jam: '22.00', phone: { jenis: 'story', judul: 'nikita.nyanyi', pesan: ['#jepret', 'Haha, konser tunggal.', 'Penonton: kucingnya doang.'] } });
D.push({ ...base, t0: 30.2, t1: 32.3, loc: 'kamar', cast: K, cam: 'hp', jam: '22.01', phone: { jenis: 'chat', grup: true, judul: '10 Gabut', pesan: ['> 📷 Foto: Haha, konser tunggal. Penonton: kucingnya doang.', 'Raka: WKWKWKWK', 'Tio: 😂😂😂', 'Putri: 💀💀💀', 'Justin: 🤣🤣'] } });
const BAR = () => (H > W ? 150 : 88);
export const shots = D.map((d) => { const sh = autoShot(d); return { t0: d.t0, t1: d.t1, build(S) { const up = sh.build(S) || (() => {});
  return (lt, k, t, hud) => { const g = up(lt, k, t, hud) || 'malam'; if (W > H) { S.cam.fov *= 1.12; S.cam.updateProjectionMatrix(); } const B = BAR(); hud.fillStyle = '#000'; hud.fillRect(0, 0, W, B); hud.fillRect(0, H - B, W, B); return g; }; } }; });
export const meta = { title: ['', ''] };
