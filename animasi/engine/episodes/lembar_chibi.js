// Lembar cek konsistensi gaya chibi: tiap tokoh 1 gambar seluruh tubuh + 1 close-up (potret 720x1280).
// Render: GAYA=chibi node render.cjs lembar_chibi --still 0.5,1.5,... <dir>  (genap = seluruh tubuh, ganjil = close-up)
import * as THREE from 'three';
import { CAST, santai } from '../lib/cast.js';
import { POSES } from '../lib/char.js';
import { toon } from '../lib/core.js';

const studio = (S) => {
  S.scene.userData.clear = 0xf3e7d3;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), toon('#e8d9bf')); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fl.userData.outlineParameters = { visible: false }; S.scene.add(fl);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), toon('#f6ead6')); bg.position.set(0, 10, -3); bg.userData.outlineParameters = { visible: false }; S.scene.add(bg);
  S.scene.add(new THREE.HemisphereLight('#ffffff', '#b9ab95', 1.6));
  const sun = new THREE.DirectionalLight('#fff1da', 1.5); sun.position.set(3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -1 }); S.scene.add(sun);
};
const label = (hud, a, b) => { hud.textAlign = 'center'; hud.fillStyle = '#3a2a20'; hud.font = '800 54px Nunito'; hud.fillText(a, 360, 110); hud.fillStyle = '#8a6a4a'; hud.font = '700 30px Nunito'; hud.fillText(b, 360, 158); hud.textAlign = 'left'; };
const TOKOH_CEK = [['aldo', 'ALDO', 'baju santai', true], ['dika', 'DIKA', 'baju santai', true], ['gelly', 'GELLY', 'seragam'], ['hissari', 'HISSARI', 'seragam'],
  ['eki', 'EKI', 'baju santai', true], ['lara', 'LARA', 'baju santai', true], ['misel', 'MISEL', 'seragam'], ['aulia', 'AULIA', 'seragam']];
const L = [];
for (const [k, nama, baju, sa] of TOKOH_CEK) for (const dekat of [false, true]) L.push({
  build(S) {
    studio(S); const c = CAST[k](sa ? santai(k) : {}); S.add(c, [0, 0, 0], dekat ? -0.35 : -0.25);
    S.camMove(0, dekat ? { pos: [0.6, 1.8, 4.6], look: [0, 1.55, 0], fov: 30 } : { pos: [0, 1.35, 8.2], look: [0, 1.05, 0], fov: 24 });
    return (lt, kk, t, hud) => { c.act(dekat ? {} : (POSES.berdiri || {}), dekat ? 'senyum' : 'netral', 1.3, false, 0); label(hud, nama, (dekat ? 'close-up' : 'seluruh tubuh') + ' · ' + baju); return { sat: 1, grain: 0 }; };
  },
});
export const shots = L.map((s, i) => ({ t0: i, t1: i + 1, ...s }));
export const duration = L.length;
