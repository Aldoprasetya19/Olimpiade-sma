// Lembar tampilan tokoh gaya 2,5D: depan, tiga perempat, samping, belakang + ekspresi & pose. Render: LAND=1 node render.cjs lembar_tokoh --still 0.5,1.5,... dir
import * as THREE from 'three';
import { CAST, santai } from '../lib/cast.js';
import { POSES, GAYA } from '../lib/char.js';
import { toon } from '../lib/core.js';

const studio = (S) => {
  S.scene.userData.clear = 0xf3efe6;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon('#e9e2d3')); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fl.userData.outlineParameters = { visible: false }; S.scene.add(fl);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), toon('#f3efe6')); bg.position.set(0, 10, -4); bg.userData.outlineParameters = { visible: false }; S.scene.add(bg);
  S.scene.add(new THREE.HemisphereLight('#ffffff', '#b9ab95', 1.6));
  const sun = new THREE.DirectionalLight('#fff4e0', 1.4); sun.position.set(3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -2 }); S.scene.add(sun);
};
const label = (hud, txt, x, y, size = 26, color = '#3a2a20') => { hud.fillStyle = color; hud.font = `800 ${size}px Nunito`; hud.textAlign = 'center'; hud.fillText(txt, x, y); hud.textAlign = 'left'; };

// satu tokoh, empat arah
const putar = (nama, judul, opt = {}) => ({
  build(S) {
    studio(S); const rots = [0, -Math.PI / 4, -Math.PI / 2, Math.PI]; const cs = rots.map((r, i) => { const c = CAST[nama](opt); S.add(c, [(i - 1.5) * 1.75, 0, 0], r); return c; });
    S.camMove(0, { pos: [0, 1.25, 11], look: [0, 1.15, 0], fov: 21 });
    return (lt, k, t, hud) => { cs.forEach(c => c.act(POSES.berdiri || {}, 'senyum', 1.2, false, 0)); label(hud, judul, 640, 52, 34);
      ['DEPAN', 'TIGA PEREMPAT', 'SAMPING', 'BELAKANG'].forEach((l, i) => label(hud, l, 640 + (i - 1.5) * 300, 690, 22, '#7a6a5a')); return { sat: 1, grain: 0 }; };
  },
});
// ekspresi + pose bertekuk
const ekspresi = (nama, judul, opt = {}) => ({
  build(S) {
    studio(S); const ex = ['netral', 'senang', 'kaget', 'sedih', 'marah']; const cs = ex.map((e, i) => { const c = CAST[nama](opt); S.add(c, [(i - 2) * 1.3, 0, 0], 0); return c; });
    S.camMove(0, { pos: [0, 1.8, 13], look: [0, 1.65, 0], fov: 18 });
    return (lt, k, t, hud) => { cs.forEach((c, i) => c.act({}, ex[i], 1.2, false, 0)); label(hud, judul, 640, 52, 34); ex.forEach((l, i) => label(hud, l.toUpperCase(), 640 + (i - 2) * 228, 690, 22, '#7a6a5a')); return { sat: 1, grain: 0 }; };
  },
});
const pose = (nama, judul, opt = {}) => ({
  build(S) {
    studio(S); const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.7), toon('#b98a5e')); box.position.set(-2.6, 0.25, -0.1); box.castShadow = true; S.scene.add(box);
    const ps = [['duduk', -2.6, 'DUDUK (LUTUT DITEKUK)'], ['hp', -0.85, 'MEMEGANG PONSEL'], ['tunjuk', 0.95, 'MENUNJUK'], ['lambai', 2.65, 'MELAMBAI']];
    const cs = ps.map(([p, x]) => { const c = CAST[nama](opt); S.add(c, [x, 0, p === 'duduk' ? 0.05 : 0], p === 'duduk' ? -0.35 : -0.3); return c; });
    const hp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.025), toon('#222')); hp.position.set(0, -0.12, 0.1); hp.rotation.x = -0.3; cs[1].handOf(-1).add(hp);
    S.camMove(0, { pos: [0, 1.4, 11], look: [0, 1.05, 0], fov: 22 });
    return (lt, k, t, hud) => { cs.forEach((c, i) => { const P = ps[i][0]; const p = P === 'duduk' ? POSES.duduk : POSES[P] || {}; c.act(p, i === 3 ? 'senang' : 'senyum', 1.2, false, 0); });
      label(hud, judul, 640, 52, 34); ps.forEach(([, x, l], i) => label(hud, l, 640 + (i - 1.5) * 300, 690, 20, '#7a6a5a')); return { sat: 1, grain: 0 }; };
  },
});

const L = [
  putar('aldo', GAYA === 'chibi' ? 'ALDO — seragam (gaya chibi 3D)' : 'ALDO — seragam (gaya 2,5D)'), putar('aldo', 'ALDO — baju santai', santai('aldo')),
  putar('gelly', 'GELLY — seragam'), putar('gelly', 'GELLY — baju santai', santai('gelly')),
  putar('hissari', 'HISSARI — seragam (contoh tokoh perempuan)'),
  ekspresi('aldo', 'ALDO — ekspresi wajah'), pose('aldo', 'ALDO — siku & lutut menekuk, tangan memegang barang', santai('aldo')),
];
export const shots = L.map((s, i) => ({ t0: i, t1: i + 1, ...s }));
export const duration = L.length;
