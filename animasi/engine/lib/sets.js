// Properti & lokasi. Semua lokasi: lantai y=0, karakter tinggi ±2.6 unit.
import * as THREE from 'three';
import { toon, flat, noOutline } from './core.js';
import { rbox, POSES } from './char.js';
export const CAST_REF = {};
import { PW, PH } from './phoneui.js';

export function mesh(geo, mat, { cast = true, recv = true } = {}) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; }
export function box(w, h, d, color, pos, opts = {}) {
  const m = mesh(opts.round ? rbox(w, h, d, opts.round) : new THREE.BoxGeometry(w, h, d), typeof color === 'string' ? toon(color, opts.mat || {}) : color, opts);
  m.position.set(...pos); if (opts.rot) m.rotation.set(...opts.rot); return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function textPlane(w, h, draw, pxW = 512) {
  const t = canvasTex(pxW, Math.round(pxW * h / w), draw);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), flat('#fff', { map: t, transparent: true }));
}
const texCache = {};
function terrazzo(base = '#d9d2c3', dots = ['#8d8476', '#b7ad9c', '#6f6a60', '#e9e4da']) {
  const k = base + dots.join();
  if (texCache[k]) return texCache[k];
  const t = canvasTex(512, 512, (x) => { x.fillStyle = base; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 1800; i++) { x.fillStyle = dots[i % dots.length]; x.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 4, 2 + Math.random() * 3); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return texCache[k] = t;
}
function tiles(base = '#c9b89a', line = '#a8977a', n = 8) {
  const t = canvasTex(512, 512, (x) => { x.fillStyle = base; x.fillRect(0, 0, 512, 512); x.strokeStyle = line; x.lineWidth = 4; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * 512 / n, 0); x.lineTo(i * 512 / n, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 512 / n); x.lineTo(512, i * 512 / n); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}
function wood(base = '#b5835a') {
  const t = canvasTex(512, 512, (x) => { x.fillStyle = base; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)'; x.fillRect(0, i * 32, 512, 32); x.fillStyle = 'rgba(60,30,10,0.25)'; x.fillRect(0, i * 32, 512, 2); x.fillRect(((i * 157) % 400), i * 32, 2, 32); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}

export function lights(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky || '#fff6e6', o.ground || '#8a7a6a', o.hemi ?? 1.6); scene.add(hemi);
  const d = new THREE.DirectionalLight(o.sun || '#fff1d6', o.sunI ?? 1.8);
  d.position.set(...(o.sunPos || [4, 9, 6])); d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024); const s = o.shadowSize || 8;
  Object.assign(d.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.5, far: 40 }); d.shadow.bias = -0.0015; d.shadow.radius = 4;
  if (o.target) d.target.position.set(...o.target);
  scene.add(d); scene.add(d.target);
  return { hemi, sun: d };
}
function sky(scene, top = '#8fc3ea', bottom = '#e8f2f8') {
  scene.background = canvasTex(4, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, top); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(0, 0, 4, 256); });
}

// ---------------- properti
export function phone(o = {}) {
  const g = new THREE.Group();
  const body = mesh(rbox(0.24, 0.48, 0.035, 0.03), toon(o.case || '#1e2328')); g.add(body);
  const c = document.createElement('canvas'); c.width = PW; c.height = PH;
  const ctx = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.215, 0.43), flat('#fff', { map: tex })); scr.position.z = 0.0185; g.add(scr);
  g.userData = { ctx, tex, screen: scr, canvas: c };
  g.draw = (fn) => { ctx.save(); fn(ctx); ctx.restore(); tex.needsUpdate = true; };
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, PW, PH); tex.needsUpdate = true;
  return g;
}
export function chair(color = '#c98b4e') {
  const g = new THREE.Group();
  g.add(box(0.9, 0.08, 0.85, color, [0, 0.42, 0], { round: 0.02 }));
  g.add(box(0.9, 0.7, 0.08, color, [0, 0.87, -0.4], { round: 0.02 }));
  for (const [x, z] of [[-0.4, -0.38], [0.4, -0.38], [-0.4, 0.38], [0.4, 0.38]]) g.add(box(0.06, 0.42, 0.06, '#2b2b2b', [x, 0.21, z]));
  return g;
}
export function desk(w = 1.9, d = 1.0, h = 0.92, top = '#c98b4e') {
  const g = new THREE.Group();
  g.add(box(w, 0.08, d, top, [0, h, 0], { round: 0.02 }));
  g.add(box(w - 0.1, 0.3, 0.05, top, [0, h - 0.2, -d / 2 + 0.06]));
  for (const [x, z] of [[-w / 2 + 0.06, -d / 2 + 0.06], [w / 2 - 0.06, -d / 2 + 0.06], [-w / 2 + 0.06, d / 2 - 0.06], [w / 2 - 0.06, d / 2 - 0.06]]) g.add(box(0.06, h, 0.06, '#2b2b2b', [x, h / 2, z]));
  return g;
}
export function paper(w = 0.42, d = 0.58, lines = 8) {
  const t = canvasTex(256, 360, (x) => { x.fillStyle = '#f7f4ec'; x.fillRect(0, 0, 256, 360); x.fillStyle = '#9aa'; for (let i = 0; i < lines; i++) x.fillRect(24, 40 + i * 36, 200 - (i % 3) * 30, 6); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), flat('#fff', { map: t })); m.rotation.x = -Math.PI / 2; return m;
}
export function bread(label = 'ROTI') {
  const g = new THREE.Group();
  const t = canvasTex(256, 160, (x) => { x.fillStyle = '#f2d16b'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#c0392b'; x.fillRect(0, 50, 256, 60); x.fillStyle = '#fff'; x.font = 'bold 44px Oswald'; x.textAlign = 'center'; x.fillText(label, 128, 96); });
  const m = mesh(rbox(0.42, 0.16, 0.3, 0.07), toon('#ffffff', { map: t })); g.add(m); return g;
}
export function plate() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.04, 24), toon('#f4f4f0')));
  const s = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.01, 12), toon('#e0a060')); s.position.set(0.08, 0.03, 0.05); g.add(s);
  return g;
}
export function celengan() { // celengan ayam tanah liat (JANJI | SETELAH UJIAN)
  const g = new THREE.Group(); g.name = 'celengan';
  const b = mesh(new THREE.SphereGeometry(0.15, 16, 12), toon('#d9783a')); b.scale.set(1.25, 1, 1); g.add(b);
  const h = mesh(new THREE.SphereGeometry(0.08, 12, 10), toon('#d9783a')); h.position.set(0.17, 0.11, 0); g.add(h);
  g.add(box(0.06, 0.05, 0.03, '#f1c40f', [0.25, 0.1, 0])); g.add(box(0.05, 0.06, 0.02, '#c0392b', [0.17, 0.2, 0]));
  g.add(box(0.1, 0.01, 0.02, '#3a2010', [0, 0.15, 0])); return g;
}
export function camilan() { // bungkus keripik
  const g = new THREE.Group(); g.name = 'camilan';
  const t = canvasTex(128, 160, (x) => { x.fillStyle = '#e67e22'; x.fillRect(0, 0, 128, 160); x.fillStyle = '#c0392b'; x.fillRect(0, 50, 128, 50); x.fillStyle = '#fff'; x.font = 'bold 30px Oswald'; x.textAlign = 'center'; x.fillText('KRIPIK', 64, 86); });
  g.add(mesh(rbox(0.2, 0.26, 0.07, 0.03), toon('#ffffff', { map: t }))); return g;
}
export function esGelas() { const g = new THREE.Group(); const m = mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.28, 16), toon('#e8a24a', { transparent: true, opacity: 0.88 })); m.position.y = 0.14; g.add(m);
  const tutup = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 16), toon('#f4f4f4', { transparent: true, opacity: 0.7 })); tutup.position.y = 0.29; g.add(tutup);
  const sd = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), toon('#e74c3c')); sd.position.set(0.02, 0.38, 0); sd.rotation.z = 0.15; sd.name = 'sedotan'; g.add(sd); return g; }
export function glass(color = '#d9eef7') { const m = mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.24, 16), toon(color, { transparent: true, opacity: 0.8 })); m.position.y = 0.12; const g = new THREE.Group(); g.add(m); return g; }
export function plant() {
  const g = new THREE.Group(); g.add(box(0.4, 0.4, 0.4, '#a0522d', [0, 0.2, 0], { round: 0.05 }));
  for (let i = 0; i < 5; i++) { const l = mesh(new THREE.SphereGeometry(0.22, 10, 8), toon('#4f9a5a')); l.position.set(Math.sin(i * 1.3) * 0.15, 0.55 + (i % 2) * 0.15, Math.cos(i * 1.3) * 0.15); g.add(l); }
  return g;
}
export function tree(h = 3.5) {
  const g = new THREE.Group(); g.add(box(0.35, h, 0.35, '#7a5233', [0, h / 2, 0]));
  for (let i = 0; i < 4; i++) { const l = mesh(rbox(1.6 - i * 0.2, 1, 1.6 - i * 0.2, 0.3), toon(i % 2 ? '#5aa05c' : '#4a8d4f')); l.position.set((i % 2) * 0.3 - 0.15, h + i * 0.55 - 0.2, ((i + 1) % 2) * 0.3 - 0.15); g.add(l); }
  return g;
}
export function signBoard(text = 'XII IPA 2') {
  const g = new THREE.Group();
  const t = canvasTex(512, 128, (x) => { x.fillStyle = '#1f5f8b'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(10, 10, 492, 108); x.fillStyle = '#fff'; x.font = 'bold 72px Oswald'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 68); });
  const front = mesh(new THREE.BoxGeometry(1.8, 0.45, 0.06), [toon('#1f5f8b'), toon('#1f5f8b'), toon('#1f5f8b'), toon('#1f5f8b'), toon('#fff', { map: t }), toon('#1f5f8b')]);
  g.add(front); return g;
}
export function ladder(h = 3) {
  const g = new THREE.Group(); const m = '#b8bec4';
  for (const s of [-1, 1]) g.add(box(0.07, h, 0.07, m, [s * 0.3, h / 2, 0]));
  for (let i = 1; i < h / 0.38; i++) g.add(box(0.6, 0.05, 0.06, m, [0, i * 0.38, 0]));
  return g;
}
export function crate(color = '#2f7fc1') { const g = new THREE.Group(); g.add(box(0.8, 0.5, 0.6, color, [0, 0.25, 0], { round: 0.03 })); return g; }
export function piala() {
  const g = new THREE.Group(); const gold = toon('#f2c230'), gd = toon('#c99a1a');
  g.add(box(0.36, 0.12, 0.36, '#5d4033', [0, 0.06, 0], { round: 0.02 }));
  const st = mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.22, 12), gd); st.position.y = 0.23; g.add(st);
  const cup = mesh(new THREE.CylinderGeometry(0.2, 0.09, 0.32, 20), gold); cup.position.y = 0.5; g.add(cup);
  for (const s of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 16), gold); h.position.set(s * 0.22, 0.52, 0); h.rotation.y = Math.PI / 2; g.add(h); }
  return g;
}
export function kalengCat() { const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.26, 16), toon('#d8d8d8')); c.position.y = 0.13; g.add(c); const l = mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.03, 16), toon('#e0b020')); l.position.y = 0.27; g.add(l); return g; }
export function mobilJalan(color = '#2d7dd2') { // mobil sederhana menghadap +x (kaca gelap, lampu depan/belakang)
  const g = new THREE.Group(); g.add(box(3.4, 0.7, 1.6, color, [0, 0.62, 0], { round: 0.12 })); g.add(box(1.9, 0.6, 1.45, color, [-0.15, 1.22, 0], { round: 0.12 }));
  for (const sd of [-1, 1]) g.add(box(1.7, 0.42, 0.02, noOutline(flat('#2b3440')), [-0.15, 1.24, sd * 0.735], { cast: false }));
  g.add(box(0.02, 0.4, 1.3, noOutline(flat('#2b3440')), [0.81, 1.22, 0], { cast: false })); g.add(box(0.02, 0.4, 1.3, noOutline(flat('#2b3440')), [-1.11, 1.22, 0], { cast: false }));
  const roda = []; for (const x of [-1.1, 1.1]) for (const z of [-0.78, 0.78]) { const w = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 16), toon('#1d1d1d')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.33, z); g.add(w); roda.push(w); }
  for (const z of [-0.55, 0.55]) { const l = mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff6c8' })); l.position.set(1.71, 0.72, z); g.add(l); const r = mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#e74c3c' })); r.position.set(-1.71, 0.72, z); g.add(r); }
  g.userData.roda = roda; return g;
}
export function motor(color = '#c0392b', tua = false) { // menghadap +x; userData.roda, lampu
  const g = new THREE.Group(); const roda = [];
  for (const x of [-0.75, 0.75]) { const w = new THREE.Group(); w.position.set(x, 0.36, 0); const tire = mesh(new THREE.TorusGeometry(0.28, 0.09, 10, 20), toon('#1d1d1d')); w.add(tire);
    const hub = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 12), toon('#9aa0a6')); hub.rotation.x = Math.PI / 2; w.add(hub); g.add(w); roda.push(w); }
  g.add(box(1.25, 0.3, 0.34, color, [0, 0.7, 0], { round: 0.08 })); g.add(box(0.85, 0.12, 0.38, '#222', [-0.2, 0.9, 0], { round: 0.05 }));
  g.add(box(0.1, 0.6, 0.1, '#555', [0.62, 0.95, 0], { rot: [0, 0, -0.35] })); g.add(box(0.08, 0.08, 0.8, '#333', [0.75, 1.25, 0]));
  const lamp = mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: tua ? '#fff2b0' : '#fffbe6' })); lamp.position.set(0.85, 1.05, 0); g.add(lamp);
  if (tua) { g.add(box(0.5, 0.35, 0.4, '#b03a2e', [-0.75, 1.15, 0], { round: 0.03 })); const ban = mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 16), toon('#111')); ban.position.set(-0.75, 1.42, 0); ban.rotation.x = Math.PI / 2; g.add(ban); }
  g.userData.roda = roda; g.userData.lamp = lamp; return g;
}
export function helm(color = '#2c3e50') { const g = new THREE.Group(); const h = mesh(new THREE.SphereGeometry(0.55, 18, 14), toon(color)); h.scale.set(1, 0.95, 1.05); g.add(h);
  const v = mesh(new THREE.BoxGeometry(0.7, 0.28, 0.1), toon('#111', { transparent: true, opacity: 0.85 })); v.position.set(0, 0.0, 0.5); g.add(v); return g; }
export function mobil(color = '#e8e8e8') {
  const g = new THREE.Group(); g.add(box(3.6, 0.9, 1.7, color, [0, 0.75, 0], { round: 0.15 })); g.add(box(2.0, 0.75, 1.6, color, [-0.2, 1.55, 0], { round: 0.15 }));
  g.add(box(1.9, 0.6, 1.62, noOutline(flat('#2b3a4a')), [-0.2, 1.57, 0], { cast: false }));
  for (const [x, z] of [[1.15, 0.85], [-1.15, 0.85], [1.15, -0.85], [-1.15, -0.85]]) { const w = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 16), toon('#1d1d1d')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.36, z); g.add(w); }
  const lid = box(0.1, 0.8, 1.5, color, [-1.85, 1.6, 0], { rot: [0, 0, -1.0] }); g.add(lid); return g;
}
export function mesinBoba() { const g = new THREE.Group(); g.add(box(0.55, 0.7, 0.5, '#d7dde3', [0, 0.35, 0], { round: 0.05 })); g.add(box(0.35, 0.12, 0.35, '#e74c3c', [0, 0.78, 0])); g.add(box(0.2, 0.2, 0.05, noOutline(flat('#2ecc71')), [0, 0.45, 0.26])); return g; }
export function coolerBox() { const g = new THREE.Group(); g.add(box(0.8, 0.5, 0.5, '#2d7dd2', [0, 0.25, 0], { round: 0.06 })); g.add(box(0.84, 0.1, 0.54, '#ffffff', [0, 0.52, 0], { round: 0.04 })); return g; }
export function termos() { const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.55, 16), toon('#e74c3c')); c.position.y = 0.28; g.add(c); const l = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 12), toon('#333')); l.position.y = 0.6; g.add(l); return g; }
export function gitar() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 20), toon('#7b3f1a')); b.rotation.x = Math.PI / 2; g.add(b);
  const b2 = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.1, 20), toon('#7b3f1a')); b2.rotation.x = Math.PI / 2; b2.position.y = 0.3; g.add(b2);
  const h = mesh(new THREE.CircleGeometry(0.08, 14), flat('#2b1a10')); h.position.set(0, 0.08, 0.051); g.add(h); g.add(box(0.07, 0.75, 0.05, '#3a2414', [0, 0.75, 0])); g.add(box(0.11, 0.18, 0.05, '#2a1a0e', [0, 1.2, 0])); return g; }
export function ukulele() { const g = new THREE.Group(); const w = '#c98a4b';
  const b = mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.09, 20), toon(w)); b.rotation.x = Math.PI / 2; g.add(b);
  const b2 = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.09, 20), toon(w)); b2.rotation.x = Math.PI / 2; b2.position.y = 0.25; g.add(b2);
  const h = mesh(new THREE.CircleGeometry(0.065, 14), flat('#2b1a10')); h.position.set(0, 0.16, 0.046); g.add(h);
  g.add(box(0.055, 0.62, 0.04, '#6b3d1e', [0, 0.62, 0])); g.add(box(0.09, 0.13, 0.04, '#3a2210', [0, 1.0, 0])); return g; }
export function roti() { const g = new THREE.Group(); g.add(box(0.26, 0.13, 0.16, '#d9a066', [0, 0, 0], { round: 0.05 })); g.add(box(0.2, 0.03, 0.1, '#8a4b20', [0, 0.07, 0])); const bk = box(0.15, 0.15, 0.18, '#e74c3c', [0.08, -0.01, 0], { round: 0.02 }); bk.name = 'bungkusRoti'; g.add(bk); return g; }
export function pulpen() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.17, 8), toon('#2d7dd2')); g.add(b); const t = mesh(new THREE.ConeGeometry(0.014, 0.03, 8), toon('#ddd')); t.position.y = -0.1; t.rotation.x = Math.PI; g.add(t); return g; }
export function botol() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 12), toon('#cfe8f5')); g.add(b); const t = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 10), toon('#2d7dd2')); t.position.y = 0.14; g.add(t); return g; }
export function kucing(o = {}) { // kucing oranye: melingkar tidur, atau duduk (bangun)
  const g = new THREE.Group(); g.name = 'kucing'; const war = '#e8913a';
  const sp = (r, sx, sy, sz, x, y, z, c = war) => { const m = mesh(new THREE.SphereGeometry(r, 16, 12), toon(c)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); g.add(m); return m; };
  const telinga = (x, y, z, ry) => { const e = mesh(new THREE.ConeGeometry(0.045, 0.08, 4), toon(war)); e.position.set(x, y, z); e.rotation.y = ry; g.add(e); };
  if (!o.bangun) {
    const badan = sp(0.2, 1.3, 0.6, 1.0, 0, 0.12, 0); badan.name = 'badanKucing';
    sp(0.1, 1, 0.9, 1, 0.2, 0.12, 0.13); telinga(0.17, 0.22, 0.13, 0); telinga(0.25, 0.21, 0.1, 0);
    const ek = mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 16, Math.PI * 0.9), toon(war)); ek.rotation.x = Math.PI / 2; ek.position.set(0, 0.06, 0); g.add(ek);
    for (const dx of [-0.08, 0.02, 0.12]) g.add(box(0.03, 0.01, 0.12, '#c46f22', [dx, 0.24, -0.02], { cast: false }));
  } else {
    sp(0.16, 1, 1.25, 1.1, 0, 0.2, 0); sp(0.12, 1, 0.95, 1, 0, 0.45, 0.05); telinga(-0.065, 0.56, 0.05, 0); telinga(0.065, 0.56, 0.05, 0);
    for (const dx of [-0.045, 0.045]) { const m = mesh(new THREE.SphereGeometry(0.02, 8, 6), flat('#2b1a10')); m.position.set(dx, 0.47, 0.16); g.add(m); }
    const ek = box(0.05, 0.05, 0.3, war, [0.12, 0.04, -0.15], { rot: [0, 0.5, 0] }); g.add(ek);
  }
  return g;
}
// gitar dipasang mengikuti kedua tangan pose gitar: badan di tangan kanan (petik), leher menuju tangan kiri
export function pasangGitar(c, pose = POSES.gitar, alat = null) {
  const g = alat || gitar(); c.torso.add(g); c.applyPose(pose); c.root.updateMatrixWorld(true);
  const R = c.torso.worldToLocal(c.handOf(-1).getWorldPosition(new THREE.Vector3())), L = c.torso.worldToLocal(c.handOf(1).getWorldPosition(new THREE.Vector3()));
  const y = L.clone().sub(R); const len = y.length(); y.normalize();
  const z = new THREE.Vector3(0, 0, 1); z.sub(y.clone().multiplyScalar(z.dot(y))).normalize(); const x = new THREE.Vector3().crossVectors(y, z);
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  g.scale.setScalar(Math.min(1.35, Math.max(0.7, len / 0.95))); // tangan kiri jatuh di leher (±0,95 dari pusat badan gitar)
  g.position.copy(R).add(z.clone().multiplyScalar(-0.12)).add(y.clone().multiplyScalar(-0.05 * g.scale.x));
  return g;
}
export function mikrofon() { const g = new THREE.Group(); g.add(box(0.06, 0.25, 0.06, '#222', [0, 0, 0])); const h = mesh(new THREE.SphereGeometry(0.07, 10, 8), toon('#888')); h.position.y = 0.16; g.add(h); return g; }
function stan(label, warna, x, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, -1.6);
  g.add(box(3.2, 0.95, 0.9, '#f4f1ea', [0, 0.47, 0.7], { round: 0.03 })); g.add(box(3.25, 0.06, 0.95, warna, [0, 0.96, 0.7]));
  for (const px of [-1.6, 1.6]) for (const pz of [-0.6, 1.1]) g.add(box(0.08, 2.9, 0.08, '#888', [px, 1.45, pz]));
  g.add(box(3.6, 0.1, 2.0, warna, [0, 2.95, 0.25], { rot: [0.1, 0, 0] }));
  const sp = textPlane(3.0, 0.6, (c, w, h) => { c.fillStyle = warna; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `bold ${h * 0.55}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w / 2, h / 2 + 3); });
  sp.position.set(0, 2.55, 1.17); g.add(sp); return g;
}
export function bus(color = '#1f6fb2') { const g = new THREE.Group();
  g.add(box(10, 3.0, 2.6, color, [0, 1.9, 0], { round: 0.25 })); g.add(box(9.6, 1.0, 2.62, noOutline(flat('#2b3a4a')), [0, 2.4, 0], { cast: false }));
  g.add(box(0.1, 2.0, 1.0, '#ddd', [4.96, 1.5, 0.7], { }));
  g.add(box(0.95, 2.05, 0.02, noOutline(flat('#e9e3d6')), [4.0, 1.42, 1.312], { cast: false })); // ambang pintu terang (interior)
  for (let i = 0; i < 2; i++) g.add(box(0.95, 0.12, 0.3, '#9a9a9a', [4.0, 0.5 + i * 0.28, 1.2 + (1 - i) * 0.25]));
  const pintu = new THREE.Group(); pintu.name = 'pintuBus'; pintu.position.set(4.0, 1.5, 1.36); g.add(pintu);
  pintu.add(box(0.92, 2.0, 0.05, '#f1f1ee', [0, 0, 0])); pintu.add(box(0.7, 0.8, 0.01, noOutline(flat('#9fc7dd')), [0, 0.45, 0.03], { cast: false }));
  for (const x of [-3.5, 3.2]) for (const z of [-1.3, 1.3]) { const w = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16), toon('#1d1d1d')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); g.add(w); }
  const tx = textPlane(4, 0.5, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `bold ${h * 0.6}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PARIWISATA NYUATAN', w / 2, h / 2 + 2); });
  tx.position.set(-0.5, 1.2, 1.32); g.add(tx); return g; }

// ---------- alat band (seri "Satu Lagu")
export function gitarListrik(warna = '#c0392b', bass = false) { const g = new THREE.Group();
  g.add(box(0.5, 0.5, 0.09, warna, [0, 0.05, 0], { round: 0.12 })); g.add(box(0.36, 0.32, 0.09, warna, [0.08, 0.36, 0], { round: 0.1 }));
  g.add(box(0.06, 0.12, 0.02, noOutline(flat('#222')), [0, 0.12, 0.05], { cast: false })); g.add(box(0.07, bass ? 0.95 : 0.75, 0.05, '#2a1a0e', [0, bass ? 0.85 : 0.75, 0]));
  g.add(box(0.11, 0.18, 0.05, '#111', [0, bass ? 1.38 : 1.2, 0])); return g; }
export function micStand() { const g = new THREE.Group(); g.add(box(0.5, 0.04, 0.5, '#222', [0, 0.02, 0]));
  g.add(box(0.04, 1.75, 0.04, '#333', [0, 0.9, 0])); const m = mesikrofonKepala(); m.position.set(0, 1.85, 0.08); m.rotation.x = 0.5; m.name = 'micKepala'; g.add(m); return g; }
function mesikrofonKepala() { const g = new THREE.Group(); g.add(box(0.05, 0.2, 0.05, '#222', [0, 0, 0])); const h = mesh(new THREE.SphereGeometry(0.065, 10, 8), toon('#999')); h.position.y = 0.13; g.add(h); return g; }
export function ampli(w = 0.8, h = 0.8) { const g = new THREE.Group(); g.add(box(w, h, 0.45, '#1e1e1e', [0, h / 2, 0], { round: 0.03 }));
  const sp = mesh(new THREE.CircleGeometry(Math.min(w, h) * 0.32, 18), noOutline(flat('#3a3a3a'))); sp.position.set(0, h * 0.45, 0.231); g.add(sp);
  g.add(box(w * 0.9, 0.07, 0.02, noOutline(flat('#c9a227')), [0, h * 0.88, 0.232], { cast: false })); return g; }
export function drumKit() { const g = new THREE.Group();
  const bd = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.4, 22), toon('#b03a2e')); bd.rotation.x = Math.PI / 2; bd.position.set(0, 0.45, 0.35); g.add(bd);
  const kul = mesh(new THREE.CircleGeometry(0.38, 22), noOutline(flat('#f4efe6'))); kul.position.set(0, 0.45, 0.556); g.add(kul);
  const tx = textPlane(0.5, 0.14, (c, w, h) => { c.fillStyle = '#b03a2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `bold ${h * 0.7}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NYUATAN', w / 2, h / 2 + 2); }); tx.position.set(0, 0.42, 0.56); g.add(tx);
  for (const [x, y, z, r, nm] of [[-0.45, 0.85, 0.15, 0.2, 'snare'], [-0.2, 1.05, 0.3, 0.16, 'tom1'], [0.2, 1.05, 0.3, 0.16, 'tom2'], [0.55, 0.75, 0.0, 0.22, 'tom3']]) {
    const d = mesh(new THREE.CylinderGeometry(r, r, 0.18, 18), toon('#b03a2e')); d.position.set(x, y, z); g.add(d); const k = mesh(new THREE.CircleGeometry(r * 0.92, 18), noOutline(flat('#f4efe6'))); k.rotation.x = -Math.PI / 2; k.position.set(x, y + 0.091, z); g.add(k);
    if (y < 0.9) g.add(box(0.03, y - 0.1, 0.03, '#888', [x, (y - 0.1) / 2, z])); }
  for (const [x, z, h, nm] of [[-0.8, 0.25, 1.35, 'simbal1'], [0.85, 0.35, 1.5, 'simbal2']]) { g.add(box(0.03, h, 0.03, '#888', [x, h / 2, z])); const cy = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.015, 20), toon('#d4a72c')); cy.position.set(x, h, z); cy.rotation.z = 0.15; cy.name = nm; g.add(cy); }
  g.add(box(0.4, 0.08, 0.4, '#222', [0, 0.5, -0.45])); g.add(box(0.05, 0.5, 0.05, '#555', [0, 0.25, -0.45])); return g; }
export function keyboardAlat() { const g = new THREE.Group();
  for (const x of [-0.45, 0.45]) g.add(box(0.05, 0.95, 0.05, '#333', [x, 0.47, 0], { rot: [0, 0, x > 0 ? -0.25 : 0.25] }));
  g.add(box(1.25, 0.1, 0.38, '#1c1c1c', [0, 0.98, 0], { round: 0.02 }));
  const tuts = textPlane(1.15, 0.22, (c, w, h) => { c.fillStyle = '#fafafa'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; for (let i = 0; i <= 36; i++) c.fillRect(i * w / 36, 0, 1.5, h); for (let i = 0; i < 36; i++) if ([1, 3, 6, 8, 10].includes(i % 12)) c.fillRect(i * w / 36 + w / 72, 0, w / 60, h * 0.6); });
  tuts.rotation.x = -Math.PI / 2; tuts.position.set(0, 1.035, 0.06); g.add(tuts); return g; }
export function stik() { const g = new THREE.Group(); g.add(box(0.03, 0.42, 0.03, '#e2c48a', [0, 0.12, 0])); return g; }
export function syal(c, warna = '#c0392b') { const s0 = mesh(new THREE.TorusGeometry(0.33, 0.12, 8, 18), toon(warna)); s0.rotation.x = Math.PI / 2; s0.position.y = 0.02; c.neck.add(s0);
  const ujung = box(0.16, 0.42, 0.08, warna, [0.12, -0.25, 0.28], { round: 0.03 }); c.neck.add(ujung); return s0; }
function orangSederhana(color, skin) { const g = new THREE.Group(); g.add(box(0.6, 0.95, 0.38, color, [0, 1.15, 0], { round: 0.12, cast: false }));
  g.add(box(0.5, 0.72, 0.36, '#2f3640', [0, 0.36, 0], { round: 0.08, cast: false })); const h = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.6, 12), toon(skin), { cast: false }); h.position.y = 1.95; g.add(h);
  const r = mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 12), toon('#2a1d16'), { cast: false }); r.position.y = 2.28; g.add(r); return g; }
function kerumunan(scene, o) { // penonton sederhana (murah), sebagian menyalakan senter HP
  const lampu = [], badan = []; const warna = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#d35400', '#16a085', '#7f8c8d', '#f39c12', '#2c3e50'], kulit = ['#c98a52', '#e0b07e', '#b07040', '#d49a64'];
  const z0 = o.z0 ?? 3.2, rows = o.rows ?? 9, perRow = o.perRow ?? 16;
  for (let r = 0; r < rows; r++) for (let i = 0; i < perRow; i++) {
    const x = -11 + i * (22 / (perRow - 1)) + (r % 2) * 0.6 + Math.sin(i * 7 + r) * 0.2, z = z0 + r * 1.25 + Math.cos(i * 3 + r) * 0.2;
    const p = orangSederhana(warna[(i * 3 + r) % warna.length], kulit[(i + r) % 4]); p.position.set(x, 0, z); p.rotation.y = Math.PI + Math.sin(i + r) * 0.2; scene.add(p); badan.push(p);
    const on = ((i * 37 + r * 11) % 100) / 100 < (o.senter || 0);
    if (on) { const L = new THREE.Group(); L.add(box(0.12, 0.22, 0.03, '#111', [0, 0, 0])); const g = mesh(new THREE.SphereGeometry(0.09, 8, 6), noOutline(flat('#fffbe6'))); g.position.set(0, 0.06, -0.03); L.add(g);
      const halo = mesh(new THREE.SphereGeometry(0.16, 10, 8), noOutline(flat('#fff3b0', { transparent: true, opacity: 0.45, depthWrite: false })), { cast: false }); halo.position.copy(g.position); L.add(halo);
      L.position.set(x + 0.25, 2.85, z); L.userData.ph = i * 0.7 + r; scene.add(L); lampu.push(L); }
  }
  return { lampu, badan };
}
export function bag(color = '#2d3a4a') { const g = new THREE.Group(); g.add(box(0.6, 0.7, 0.3, color, [0, 0.35, 0], { round: 0.1 })); return g; }

function windowPane(w, h, glassColor, frame = '#f1f1f1') {
  const g = new THREE.Group();
  g.add(box(w, h, 0.05, noOutline(flat(glassColor)), [0, 0, 0], { cast: false }));
  for (const [ww, hh, x, y] of [[w + 0.1, 0.1, 0, h / 2], [w + 0.1, 0.1, 0, -h / 2], [0.1, h, -w / 2, 0], [0.1, h, w / 2, 0], [0.06, h, 0, 0]]) g.add(box(ww, hh, 0.1, frame, [x, y, 0.03]));
  return g;
}
function door(color = '#8b5a3c') { // engsel di kiri; userData.leaf diputar untuk membuka
  const g = new THREE.Group(); g.name = 'pintu';
  g.add(box(1.4, 3.0, 0.04, noOutline(flat('#1a1612')), [0, 1.5, -0.04], { cast: false }));
  const leaf = new THREE.Group(); leaf.position.set(-0.65, 0, 0); g.add(leaf);
  leaf.add(box(1.3, 2.9, 0.1, color, [0.65, 1.45, 0])); leaf.add(box(0.08, 0.08, 0.1, '#d4af37', [1.15, 1.4, 0.08]));
  g.userData.leaf = leaf; return g;
}

// ---------------- lokasi
function room(scene, o) {
  const { w = 12, d = 10, h = 4.6, wall = '#efe2c7', floorMat, trim } = o;
  const floor = mesh(new THREE.PlaneGeometry(w, d * 3), floorMat, { cast: false }); floor.rotation.x = -Math.PI / 2; noOutline(floor.material); scene.add(floor);
  const wm = toon(wall); noOutline(wm);
  const back = mesh(new THREE.PlaneGeometry(w, h), wm, { cast: false }); back.position.set(0, h / 2, -d / 2); scene.add(back);
  for (const s of [-1, 1]) { const side = mesh(new THREE.PlaneGeometry(d, h), wm, { cast: false }); side.position.set(s * w / 2, h / 2, 0); side.rotation.y = -s * Math.PI / 2; scene.add(side); }
  const ceil = mesh(new THREE.PlaneGeometry(w, d), noOutline(flat(o.ceil || '#f3efe6')), { cast: false }); ceil.position.y = h; ceil.rotation.x = Math.PI / 2; scene.add(ceil);
  const front = mesh(new THREE.PlaneGeometry(w, h), wm, { cast: false }); front.position.set(0, h / 2, d / 2); front.rotation.y = Math.PI; scene.add(front);
  if (trim) {
    const tm = noOutline(toon(trim));
    scene.add(box(w, 1.0, 0.03, tm, [0, 0.5, -d / 2 + 0.02], { cast: false }));
    for (const s of [-1, 1]) scene.add(box(0.03, 1.0, d, tm, [s * (w / 2 - 0.02), 0.5, 0], { cast: false }));
  }
}

export const SETS = {
  rumah(scene, o = {}) { // ruang makan malam, dapur di belakang
    scene.userData.clear = 0x222222;
    room(scene, { w: 12, d: 11, wall: '#e9d9bd', floorMat: toon('#fff', { map: wood('#a87850') }), ceil: '#efe6d6' });
    lights(scene, { sky: '#ffe9c9', ground: '#6a5040', hemi: 1.5, sun: '#ffd9a6', sunI: 1.4, sunPos: [1, 8, 3] });
    const lamp = new THREE.PointLight('#ffcf8a', 6, 8, 1.6); lamp.position.set(0, 3.6, 0); scene.add(lamp);
    const shade = mesh(new THREE.ConeGeometry(0.55, 0.45, 20, 1, true), toon('#f1c36d', { side: THREE.DoubleSide })); shade.position.set(0, 3.9, 0); scene.add(shade);
    scene.add(box(0.03, 0.6, 0.03, '#333', [0, 4.3, 0]));
    // meja makan
    const t = desk(2.6, 1.4, 0.92, '#8b5a3c'); scene.add(t);
    const cA = chair('#7a4a2e'); cA.position.set(0, 0, 1.0); cA.rotation.y = Math.PI; scene.add(cA);
    const cB = chair('#7a4a2e'); cB.position.set(-1.0, 0, -1.0); scene.add(cB);
    const pl = plate(); pl.position.set(0.1, 0.98, 0.35); scene.add(pl);
    const gl = glass(); gl.position.set(0.65, 0.96, 0.3); scene.add(gl);
    // dapur di belakang
    scene.add(box(5, 1.1, 0.9, '#d6d0c4', [1.8, 0.55, -4.9], { round: 0.03 }));
    scene.add(box(5, 0.08, 1.0, '#7d8a8c', [1.8, 1.14, -4.85]));
    scene.add(box(1.2, 2.4, 0.9, '#cfd8dc', [-2.2, 1.2, -4.9], { round: 0.05 }));
    scene.add(box(4, 0.9, 0.5, '#cdbfa6', [2.2, 2.9, -5.2], { round: 0.03 }));
    const win = windowPane(1.8, 1.4, '#1d2b4f'); win.position.set(-4.2, 2.3, -5.45); scene.add(win);
    const win2 = windowPane(1.8, 1.4, '#1d2b4f'); win2.position.set(-5.95, 2.3, 0); win2.rotation.y = Math.PI / 2; scene.add(win2);
    const pt = plant(); pt.position.set(-5.2, 0, -4.6); scene.add(pt);
    // pigura
    scene.add(box(0.9, 0.7, 0.05, '#6b4a2f', [3.5, 2.6, -5.47])); scene.add(box(0.75, 0.55, 0.02, noOutline(flat('#e8c9a0')), [3.5, 2.6, -5.43]));
    const pr = door('#6b4430'); pr.position.set(5.94, 0, 2.5); pr.rotation.y = -Math.PI / 2; scene.add(pr);
    return { meja: [0, 0.96, 0], kursiAldo: [0, 0, 1.0], dapur: [1.8, 0, -4.1] };
  },
  sekolahTangga(scene, o = {}) { // koridor + tangga, papan penunjuk kelas tergantung
    scene.userData.clear = 0x222222;
    room(scene, { w: 16, d: 12, h: 5.2, wall: '#eee3c9', floorMat: toon('#fff', { map: terrazzo() }), trim: '#3f8a5c' });
    lights(scene, { sky: '#fffaf0', ground: '#9a8f7a', hemi: 1.7, sunI: 1.5, sunPos: [6, 10, 8] });
    // tangga naik ke kiri-belakang
    const steps = new THREE.Group();
    for (let i = 0; i < 9; i++) steps.add(box(2.4, 0.3 * (i + 1), 0.5, '#d1c7b2', [0, 0.15 * (i + 1), -i * 0.5], { round: 0.02 }));
    steps.position.set(-4.5, 0, -1.5); scene.add(steps);
    for (let i = 0; i < 9; i++) scene.add(box(0.06, 1.0, 0.06, '#5a5a5a', [-3.3, 0.3 * (i + 1) + 0.5, -1.5 - i * 0.5]));
    const rail = box(0.08, 0.08, 4.8, '#5a5a5a', [-3.3, 2.4, -3.5], { rot: [-0.54, 0, 0] }); scene.add(rail);
    // pintu kelas & jendela
    const dr = door('#7b5236'); dr.position.set(3.5, 0, -5.95); scene.add(dr);
    const wn = windowPane(2.4, 1.3, '#bfe0f0'); wn.position.set(0.6, 2.4, -5.95); scene.add(wn);
    const wn2 = windowPane(2.4, 1.3, '#bfe0f0'); wn2.position.set(6.2, 2.4, -5.95); scene.add(wn2);
    // mading
    scene.add(box(1.6, 1.1, 0.06, '#b07a4a', [-1.6, 2.3, -5.95]));
    for (let i = 0; i < 4; i++) scene.add(box(0.45, 0.35, 0.02, noOutline(flat(['#f7d774', '#9fd3f2', '#f4a6a6', '#c9f2b3'][i])), [-2.0 + (i % 2) * 0.75, 2.5 - Math.floor(i / 2) * 0.48, -5.9]));
    // papan penunjuk kelas (tergantung)
    const sign = new THREE.Group(); sign.position.set(0.9, 3.85, 0);
    const pivot = new THREE.Group(); pivot.position.set(-0.9, 0, 0); sign.add(pivot);   // engsel ujung kiri
    const board = signBoard(o.signText || 'XII IPA 2'); board.position.set(0.9, 0, 0); pivot.add(board);
    for (const x of [-0.8, 0.8]) { const ch = box(0.025, 1.0, 0.025, '#444', [x + 0.9, 0.6, 0]); ch.userData.chain = x; pivot.add(ch); }
    scene.add(sign);
    // pengeras suara (toa) di dinding kanan + gelombang suara (tampil hanya di shot 'toa')
    const toa = new THREE.Group(); toa.position.set(7.55, 4.25, -3.0);
    toa.add(box(0.3, 0.12, 0.12, '#666', [0.12, 0, 0]));
    const horn = mesh(new THREE.CylinderGeometry(0.34, 0.09, 0.55, 18, 1, true), toon('#e8e8e8', { side: THREE.DoubleSide })); horn.rotation.z = Math.PI / 2 + 0.35; horn.position.set(-0.22, -0.08, 0); toa.add(horn);
    const back = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 12), toon('#555')); back.rotation.z = Math.PI / 2 - 0.35; back.position.set(0.06, 0.02, 0); toa.add(back);
    scene.add(toa);
    const gel = new THREE.Group(); gel.name = 'gelombangToa'; gel.visible = false; gel.position.set(7.0, 4.0, -3.0); gel.rotation.set(0, Math.PI / 2, 0.35);
    for (let i = 0; i < 3; i++) gel.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 6, 32), new THREE.MeshBasicMaterial({ color: '#fff7c2', transparent: true, opacity: 0.6, depthWrite: false })));
    scene.add(gel);
    if (o.buku) for (let i = 0; i < 4; i++) scene.add(box(0.42 - i * 0.03, 0.07, 0.3, ['#c0392b', '#2980b9', '#27ae60', '#f1c40f'][i], [-3.55, 0.34 + i * 0.07, -1.5], { rot: [0, i * 0.15, 0] }));
    return { sign, pivot, board };
  },
  konter(scene, o = {}) { // teras konter pulsa keluarga Aldo di desa, sore: etalase kaca, rak voucher, spanduk, pagar depan
    scene.userData.clear = 0x222222;
    sky(scene, '#f0a868', '#f9dcae');
    lights(scene, { sky: '#ffe2bc', ground: '#7a6450', hemi: 1.6, sun: '#ffbe80', sunI: 1.3, sunPos: [-8, 5, 7] });
    const g0 = mesh(new THREE.PlaneGeometry(40, 40), noOutline(toon('#b7a68a')), { cast: false }); g0.rotation.x = -Math.PI / 2; scene.add(g0);
    scene.add(box(9, 0.14, 4.6, '#d8cdb8', [0, 0.07, -1.0], { cast: false })); // lantai teras keramik
    scene.add(box(9, 3.6, 0.3, '#efe3c6', [0, 1.8, -3.35], { cast: true })); scene.add(box(9.4, 0.2, 5.2, '#9a5a3a', [0, 3.7, -0.9], { rot: [0.08, 0, 0] }));
    for (const x of [-4.2, 4.2]) scene.add(box(0.18, 3.6, 0.18, '#7a5236', [x, 1.8, 1.2]));
    const dr = door('#7b5236'); dr.name = 'pintuRumah'; dr.position.set(3.2, 0, -3.18); scene.add(dr);
    const jn = windowPane(1.6, 1.2, '#cfe8f5'); jn.position.set(-3.2, 2.0, -3.18); scene.add(jn);
    // rak voucher & kartu perdana di dinding belakang
    scene.add(box(3.6, 1.6, 0.12, '#f4f4f4', [-0.2, 2.1, -3.15]));
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) scene.add(box(0.26, 0.3, 0.02, ['#e74c3c', '#f1c40f', '#2d7dd2', '#27ae60', '#e67e22', '#8e44ad'][(i + r) % 6], [-1.75 + i * 0.39, 1.5 + r * 0.38, -3.07]));
    const sp = textPlane(4.2, 0.7, (c, w, h) => { c.fillStyle = '#c0392b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * 0.42}px Oswald`; c.fillText('ALDO CELL', w / 2, h * 0.35); c.font = `700 ${h * 0.22}px Nunito`; c.fillText('PULSA • PAKET DATA • TOKEN LISTRIK', w / 2, h * 0.75); });
    sp.position.set(-0.2, 3.25, -3.17); scene.add(sp);
    // etalase kaca + rangka
    scene.add(box(3.2, 0.12, 0.7, '#5a3a24', [-0.2, 0.06, -1.25])); scene.add(box(3.2, 0.06, 0.72, '#8a6a4a', [-0.2, 1.05, -1.25]));
    const kaca = mesh(new THREE.BoxGeometry(3.1, 0.9, 0.62), new THREE.MeshToonMaterial({ color: '#cfe8f5', transparent: true, opacity: 0.35 })); kaca.position.set(-0.2, 0.58, -1.25); scene.add(kaca);
    for (let i = 0; i < 10; i++) scene.add(box(0.22, 0.14, 0.02, ['#e74c3c', '#f1c40f', '#2d7dd2', '#27ae60'][i % 4], [-1.5 + i * 0.28, 0.45 + (i % 2) * 0.25, -1.22], { rot: [-0.3, 0, 0] }));
    for (const x of [-1.78, 1.38]) scene.add(box(0.06, 1.0, 0.7, '#8a6a4a', [x, 0.55, -1.25]));
    const bk = new THREE.Group(); bk.name = 'bukuKas'; bk.add(box(0.36, 0.03, 0.26, '#2c3e50', [0, 0, 0])); bk.add(box(0.34, 0.012, 0.24, '#fbf7ea', [0, 0.02, 0])); bk.position.set(0.55, 1.09, -1.3); scene.add(bk);
    const hpE = phone(); hpE.name = 'hpEtalase'; hpE.position.set(-0.75, 1.1, -1.05); hpE.rotation.set(-Math.PI / 2, 0, 0.3); hpE.visible = !!o.hpEtalase; scene.add(hpE);
    const isi = new THREE.PointLight('#ffe8c8', 2.4, 6, 1.3); isi.position.set(0.2, 2.9, 0.4); scene.add(isi); // lampu teras: wajah tetap terbaca
    if (o.hpEtalase) { hpE.draw((x) => { x.fillStyle = '#141a2a'; x.fillRect(0, 0, 540, 1080); x.fillStyle = '#fff'; x.font = '300 110px Nunito'; x.textAlign = 'center'; x.fillText('16.45', 270, 260);
      x.fillStyle = 'rgba(255,255,255,0.92)'; x.beginPath(); x.roundRect(30, 420, 480, 170, 26); x.fill(); x.fillStyle = '#c0392b'; x.beginPath(); x.arc(90, 480, 30, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#111'; x.textAlign = 'left'; x.font = '800 30px Nunito'; x.fillText('Operator', 140, 470); x.font = '600 26px Nunito'; x.fillText('Paket Data 10 GB berhasil', 60, 540); x.fillText('diaktifkan. Selamat menikmati!', 60, 575); }); }
    const kursi = chair('#7a5236'); kursi.position.set(-0.2, 0, -2.25); scene.add(kursi); // kursi Aldo di balik etalase
    const st = new THREE.Group(); st.add(mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.06, 16), toon('#d63031'))); st.children[0].position.y = 0.45; for (const a of [0, 1.57, 3.14, 4.71]) st.add(box(0.04, 0.45, 0.04, '#d63031', [Math.cos(a) * 0.15, 0.22, Math.sin(a) * 0.15])); st.position.set(0.25, 0, 0.05); scene.add(st); // bangku plastik
    // pagar depan + gerbang (pintu)
    for (let i = 0; i < 18; i++) { const x = -6 + i * 0.7; if (x > 1.0 && x < 2.4) continue; scene.add(box(0.06, 1.1, 0.06, '#4a4a4a', [x, 0.55, 4.5])); }
    scene.add(box(5.6, 0.06, 0.06, '#4a4a4a', [-3.2, 1.05, 4.5])); scene.add(box(3.6, 0.06, 0.06, '#4a4a4a', [4.4, 1.05, 4.5]));
    const gt = door('#4a4a4a'); gt.position.set(1.7, 0, 4.5); gt.rotation.y = Math.PI; gt.scale.set(1, 0.4, 1); gt.children[0].visible = false; scene.add(gt);
    // jalan desa + pohon + tiang listrik
    const road = mesh(new THREE.PlaneGeometry(60, 4), noOutline(toon('#7a7a7a')), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 7.2); scene.add(road);
    for (let i = 0; i < 7; i++) { const t = tree(3.2 + (i % 3) * 0.5); t.position.set(-14 + i * 5, 0, 10.5 + (i % 2) * 1.5); scene.add(t); }
    scene.add(box(0.14, 6, 0.14, '#6a5a4a', [-5.5, 3, 5.6])); scene.add(box(1.6, 0.08, 0.08, '#6a5a4a', [-5.5, 5.6, 5.6]));
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 12), new THREE.MeshBasicMaterial({ color: '#ffd28a' })); sun.position.set(-24, 4, 22); scene.add(sun);
    const lalu = [mobilJalan('#2d7dd2'), mobilJalan('#e8e8e8')]; lalu.forEach((m, i) => { m.position.set(-25, 0, 6.6 + i * 1.2); m.rotation.y = i ? Math.PI : 0; scene.add(m); });
    scene.userData.anim = (t) => { if (o.hpEtalase) hpE.position.x = -0.75 + Math.sin(t * 60) * 0.006 * (Math.sin(t * 2) > 0 ? 1 : 0); lalu.forEach((m, i) => { const dir = i ? -1 : 1, per = 18 + i * 7, u = ((t + i * 9) % per) / per; m.position.x = dir * (-25 + u * 50); }); };
    return {};
  },
  taman(scene, o = {}) { // taman kota sore: kolam, bangku batu, deretan lampu taman, bangunan tua, jembatan kayu
    scene.userData.clear = 0x222222;
    sky(scene, '#f2a76a', '#fbe2b8');
    lights(scene, { sky: '#ffe8c8', ground: '#6a7a50', hemi: 1.6, sun: '#ffc888', sunI: 1.4, sunPos: [-9, 6, 6] });
    const g0 = mesh(new THREE.PlaneGeometry(60, 60), noOutline(toon('#7fae5a')), { cast: false }); g0.rotation.x = -Math.PI / 2; scene.add(g0);
    const jl = mesh(new THREE.PlaneGeometry(2.4, 30), noOutline(toon('#cdbf9f')), { cast: false }); jl.rotation.x = -Math.PI / 2; jl.position.set(1.8, 0.01, 0); scene.add(jl);
    const kl = mesh(new THREE.CircleGeometry(2.6, 32), noOutline(toon('#5fa8c8')), { cast: false }); kl.rotation.x = -Math.PI / 2; kl.position.set(-4.2, 0.02, 0.6); scene.add(kl);
    const tp = mesh(new THREE.TorusGeometry(2.6, 0.12, 8, 40), toon('#9a948a')); tp.rotation.x = Math.PI / 2; tp.position.set(-4.2, 0.08, 0.6); scene.add(tp);
    if (o.tripod) { // tripod ponsel di depan barisan (foto pengatur waktu); bangku batu dipindah ke samping
      scene.add(box(1.6, 0.42, 0.5, '#a8a29a', [-3.6, 0.21, 3.2], { round: 0.04 }));
      const tr = new THREE.Group(); tr.name = 'tripod'; for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; tr.add(box(0.03, 1.35, 0.03, '#2b2b2b', [Math.sin(a) * 0.18, 0.65, Math.cos(a) * 0.18], { rot: [Math.cos(a) * 0.14, 0, -Math.sin(a) * 0.14] })); }
      tr.add(box(0.05, 0.25, 0.05, '#2b2b2b', [0, 1.42, 0])); const hp = new THREE.Group(); hp.name = 'hpTripod'; hp.position.y = 1.6; hp.add(box(0.1, 0.2, 0.015, '#1d1f24', [0, 0, 0])); hp.add(box(0.02, 0.02, 0.006, '#555', [0.025, 0.07, -0.01]));
      const lmp = mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff4040' })); lmp.name = 'lampuTimer'; lmp.position.set(-0.03, 0.08, -0.01); hp.add(lmp); hp.visible = o.tripod === 'pasang'; tr.add(hp);
      tr.position.set(0.05, 0, 2.7); tr.rotation.y = Math.PI; scene.add(tr);
    } else scene.add(box(1.6, 0.42, 0.5, '#a8a29a', [0, 0.21, 1.25], { round: 0.04 })); // bangku batu
    for (let i = 0; i < 5; i++) { const x = -2.4 + i * 1.2, z = -3.3; scene.add(box(0.08, 2.4, 0.08, '#2c2c2c', [x, 1.2, z])); const lp = mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff2c0' })); lp.position.set(x, 2.5, z); scene.add(lp); }
    const bg = new THREE.Group(); bg.position.set(5.5, 0, -7); bg.add(box(6, 4.4, 2.5, '#e8d8b8', [0, 2.2, 0])); bg.add(box(6.4, 0.4, 2.8, '#b5543c', [0, 4.6, 0])); for (let i = 0; i < 4; i++) { bg.add(box(0.7, 1.4, 0.06, '#5a6a7a', [-2.1 + i * 1.4, 2.6, 1.27])); bg.add(box(0.3, 4.4, 0.3, '#f4ecd8', [-2.6 + i * 1.75, 2.2, 1.3])); } scene.add(bg);
    const jb = new THREE.Group(); jb.position.set(-4.2, 0, -1.8); for (let i = 0; i < 8; i++) jb.add(box(0.24, 0.06, 1.2, '#8b5a3c', [-1.0 + i * 0.28, 0.32 + Math.sin(i / 7 * Math.PI) * 0.18, 0])); for (const z of [-0.58, 0.58]) jb.add(box(2.2, 0.06, 0.06, '#6b4430', [0, 0.85, z])); scene.add(jb);
    for (let i = 0; i < 9; i++) { const t = tree(3 + (i % 3) * 0.6); t.position.set(-10 + i * 2.6, 0, -6 - (i % 2) * 2); scene.add(t); }
    return {};
  },
  terasToko(scene, o = {}) { // teras toko kelontong keluarga Aldo, sore: etalase, pintu, tembok depan tersinari senja, kursi kayu, jalan
    scene.userData.clear = 0x222222;
    sky(scene, '#f0a068', '#fbe0b4');
    lights(scene, { sky: '#ffe2bc', ground: '#7a6450', hemi: 1.5, sun: '#ffb878', sunI: 1.6, sunPos: [-6, 4, 9] });
    const g0 = mesh(new THREE.PlaneGeometry(40, 40), noOutline(toon('#b7a68a')), { cast: false }); g0.rotation.x = -Math.PI / 2; scene.add(g0);
    scene.add(box(9, 0.14, 3.6, '#d8cdb8', [0, 0.07, -0.9], { cast: false })); scene.add(box(9, 3.6, 0.3, '#f2dcb0', [0, 1.8, -2.85])); scene.add(box(9.4, 0.2, 4.2, '#9a5a3a', [0, 3.7, -0.8], { rot: [0.08, 0, 0] }));
    for (const x of [-4.2, 4.2]) scene.add(box(0.18, 3.6, 0.18, '#7a5236', [x, 1.8, 1.1]));
    const pt = door('#7b5236'); pt.name = 'pintuToko'; pt.position.set(0.9, 0, -2.68); scene.add(pt);
    scene.add(box(2.8, 1.0, 0.7, '#8b5a3c', [-2.1, 0.5, -2.2], { round: 0.02 })); const kc = mesh(new THREE.BoxGeometry(2.7, 0.7, 0.6), new THREE.MeshToonMaterial({ color: '#cfe8f5', transparent: true, opacity: 0.35 })); kc.position.set(-2.1, 1.35, -2.2); scene.add(kc);
    for (let i = 0; i < 8; i++) { const tp = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.3, 12), new THREE.MeshToonMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.6 })); tp.position.set(-3.2 + i * 0.32, 1.25, -2.2); scene.add(tp); scene.add(box(0.2, 0.18, 0.2, ['#f1c40f', '#e67e22', '#c0392b', '#27ae60'][i % 4], [-3.2 + i * 0.32, 1.2, -2.2])); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) scene.add(box(0.28, 0.32, 0.2, ['#e74c3c', '#f1c40f', '#2d7dd2', '#27ae60', '#e67e22'][(i + r) % 5], [-3.4 + i * 0.36, 2.1 + r * 0.42, -2.62]));
    const pp = textPlane(3.6, 0.6, (c, w, h) => { c.fillStyle = '#2f6d3c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * 0.5}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TOKO SEMBAKO BAROKAH', w / 2, h / 2 + 2); }); pp.position.set(-1.0, 3.25, -2.68); scene.add(pp);
    for (const x of [-0.8, 2.2]) { const ch = chair('#7a5236'); ch.position.set(x, 0, -1.6); ch.rotation.y = 0; scene.add(ch); }
    const mj = box(0.6, 0.45, 0.6, '#7a5236', [-1.6, 0.225, -1.4]); scene.add(mj);
    if (o.teh === undefined) { const gl = mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.12, 12), toon('#c08040')); gl.position.set(-1.6, 0.51, -1.4); scene.add(gl); }
    else for (let i = 0; i < o.teh; i++) { const gl = new THREE.Group(); const k = mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.24, 14), toon('#b5651d', { transparent: true, opacity: 0.85 })); k.position.y = 0.12; gl.add(k); gl.position.set(-1.75 + i * 0.3, 0.45, -1.35 + i * 0.08); scene.add(gl); } // gelas teh di meja kecil
    if (o.kursiTeh) { const ch = chair('#7a5236'); ch.position.set(-2.4, 0, -1.6); scene.add(ch); } // kursi kedua di sisi lain meja
    const road = mesh(new THREE.PlaneGeometry(60, 4.5), noOutline(toon('#7a7a7a')), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 4.6); scene.add(road);
    if (o.motor) { const m = motor('#16a085'); m.name = 'motorTamu'; m.position.set(1.4, 0, 3.4); m.rotation.y = Math.PI; scene.add(m); }
    for (let i = 0; i < 6; i++) { const t = tree(3 + (i % 3) * 0.5); t.position.set(-12 + i * 5, 0, 8.5 + (i % 2) * 1.5); scene.add(t); }
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 12), new THREE.MeshBasicMaterial({ color: '#ffd28a' })); sun.position.set(-22, 4, 24); scene.add(sun);
    return {};
  },
  minimarket(scene, o = {}) { // minimarket malam di ujung jalan: rak, kulkas minuman, meja kasir, pintu kaca
    scene.userData.clear = 0xf2f4f6;
    room(scene, { w: 12, d: 10, h: 3.8, wall: '#f4f6f8', floorMat: toon('#fff', { map: tiles('#e8ecef', '#cfd5da', 10) }), ceil: '#ffffff' });
    lights(scene, { sky: '#ffffff', ground: '#c8ccd0', hemi: 2.0, sun: '#ffffff', sunI: 0.9, sunPos: [2, 8, 4] });
    for (let i = 0; i < 4; i++) scene.add(box(2.4, 0.04, 0.25, noOutline(flat('#ffffff')), [-3 + i * 2.2, 3.76, -1.5], { cast: false }));
    const W = ['#e74c3c', '#f1c40f', '#2d7dd2', '#27ae60', '#e67e22', '#9b59b6', '#16a085', '#ecf0f1'];
    for (const [x, z] of [[-3.6, -1.6], [-1.2, -1.6], [-3.6, 0.6]]) { scene.add(box(1.8, 1.9, 0.55, '#d5dbe0', [x, 0.95, z])); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) scene.add(box(0.24, 0.3, 0.12, W[(i + r * 2) % 8], [x - 0.75 + i * 0.3, 0.3 + r * 0.45, z + sd * 0.3], { round: 0.03 })); }
    const rc = textPlane(1.2, 0.3, (c, w, h) => { c.fillStyle = '#e67e22'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * 0.6}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAMILAN', w / 2, h / 2 + 1); }); rc.position.set(-3.6, 2.15, 0.6); scene.add(rc);
    scene.add(box(3.2, 2.1, 0.7, '#dfe6ea', [-0.9, 1.05, -4.6])); for (let i = 0; i < 3; i++) { const pk = mesh(new THREE.BoxGeometry(0.95, 1.8, 0.04), new THREE.MeshToonMaterial({ color: '#cfe8f5', transparent: true, opacity: 0.4 })); pk.position.set(-1.95 + i * 1.05, 1.05, -4.24); scene.add(pk); for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) scene.add(box(0.12, 0.28, 0.12, W[(k + i + r) % 8], [-2.3 + i * 1.05 + k * 0.17, 0.35 + r * 0.42, -4.45])); }
    // meja kasir + mesin kasir
    scene.add(box(2.6, 1.0, 0.8, '#2c3e50', [2.6, 0.5, -0.4], { round: 0.02 })); scene.add(box(2.7, 0.06, 0.9, '#ecf0f1', [2.6, 1.03, -0.4]));
    scene.add(box(0.45, 0.3, 0.35, '#3a3a3a', [3.4, 1.2, -0.6], { round: 0.04 })); scene.add(box(0.4, 0.26, 0.03, noOutline(flat('#7fd3a0')), [3.4, 1.42, -0.45], { rot: [-0.4, 0, 0] }));
    scene.add(box(1.8, 2.2, 0.4, '#dfe6ea', [2.6, 1.1, -2.2])); for (let i = 0; i < 12; i++) scene.add(box(0.18, 0.22, 0.1, W[i % 8], [1.85 + (i % 6) * 0.3, 0.7 + Math.floor(i / 6) * 0.7, -1.98])); // rak rokok/pulsa belakang kasir
    if (o.belanja) { const bh = (x, z) => { const g = new THREE.Group(); g.add(box(0.14, 0.2, 0.14, '#fdfdfd', [0, 0.1, 0], { round: 0.01 })); g.add(box(0.145, 0.06, 0.145, '#f1c40f', [0, 0.14, 0])); g.position.set(x, 1.06, z); scene.add(g); }; bh(2.0, -0.25); bh(2.18, -0.22);
      const rt = box(0.26, 0.1, 0.15, '#d9a066', [2.45, 1.11, -0.2], { round: 0.04 }); scene.add(rt); scene.add(box(0.27, 0.03, 0.16, '#e74c3c', [2.45, 1.08, -0.2])); }
    const pkc = new THREE.Group(); pkc.name = 'pintu'; pkc.position.set(4.9, 0, 3.0); pkc.rotation.y = -Math.PI / 2; const kaca = mesh(new THREE.BoxGeometry(1.6, 2.6, 0.04), new THREE.MeshToonMaterial({ color: '#bfe3f5', transparent: true, opacity: 0.35 })); kaca.position.set(0, 1.3, 0); pkc.add(kaca);
    const leaf = new THREE.Group(); pkc.add(leaf); pkc.userData.leaf = leaf; scene.add(pkc); scene.add(box(0.1, 2.7, 1.7, '#7f8c8d', [5.95, 1.35, 3.0]));
    const pp = textPlane(2.6, 0.5, (c, w, h) => { c.fillStyle = '#c0392b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * 0.55}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MINIMARKET SEJAHTERA', w / 2, h / 2 + 2); }); pp.position.set(2.6, 3.2, -4.95); scene.add(pp);
    return {};
  },
  warungKopi(scene, o = {}) { // warung kopi malam (lesehan meja kayu), lampu bohlam berjajar, gerobak kopi, meja sudut
    scene.userData.clear = 0x0b0d14;
    sky(scene, '#0f1426', '#232a44');
    lights(scene, { sky: '#ffcf9a', ground: '#3a2e26', hemi: 1.1, sun: '#ffd8a0', sunI: 0.4, sunPos: [3, 6, 4] });
    const g0 = mesh(new THREE.PlaneGeometry(40, 40), noOutline(toon('#5a4e44')), { cast: false }); g0.rotation.x = -Math.PI / 2; scene.add(g0);
    scene.add(box(8, 0.12, 6, '#6b5040', [0, 0.06, -1.0], { cast: false })); scene.add(box(8.4, 0.15, 6.4, '#3a5a7a', [0, 3.2, -1.0])); for (const [x, z] of [[-3.9, -3.9], [3.9, -3.9], [-3.9, 1.9], [3.9, 1.9]]) scene.add(box(0.14, 3.2, 0.14, '#4a3a2a', [x, 1.6, z]));
    for (let i = 0; i < 12; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); b.position.set(-3.6 + i * 0.66, 3.0 - Math.sin(i / 11 * Math.PI) * 0.25, 1.85); scene.add(b); }
    for (const x of [-1.5, 1.8]) { const l = new THREE.PointLight('#ffc77a', 4, 6, 1.4); l.position.set(x, 2.7, -1.0); scene.add(l); }
    scene.add(box(2.2, 1.1, 0.8, '#b5651d', [2.6, 0.55, -3.3], { round: 0.03 })); scene.add(box(2.3, 0.08, 0.9, '#7a4a2a', [2.6, 1.13, -3.3])); for (let i = 0; i < 6; i++) scene.add(box(0.16, 0.22, 0.03, ['#5a3a22', '#c0392b', '#d4a017'][i % 3], [1.8 + i * 0.3, 1.9, -3.7]));
    const tl = textPlane(2.4, 0.5, (c, w, h) => { c.fillStyle = '#2c1a10'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd27a'; c.font = `900 ${h * 0.55}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WARKOP MANG ADI', w / 2, h / 2 + 2); }); tl.position.set(2.6, 2.6, -3.85); scene.add(tl);
    const dk = desk(1.6, 1.0, 0.78, '#7a5236'); dk.position.set(-1.6, 0, -2.4); scene.add(dk); // meja sudut
    for (const [x, z, r] of [[-2.15, -1.65, Math.PI], [-1.05, -1.65, Math.PI], [-2.15, -3.15, 0], [-1.05, -3.15, 0]]) { const ch = chair('#4a3a2a'); ch.position.set(x, 0, z); ch.rotation.y = r; scene.add(ch); }
    const Y = 0.83; const gelasK = (x, z, isi) => { const g = mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.14, 12), new THREE.MeshToonMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.5 })); g.position.set(x, Y + 0.07, z); scene.add(g); if (isi) { const c = mesh(new THREE.CylinderGeometry(0.044, 0.04, 0.02, 12), toon('#3a2214')); c.position.set(x, Y + 0.015, z); scene.add(c); } };
    gelasK(-1.25, -2.85, true); gelasK(-2.05, -2.85, true);
    if (o.airMineral) { const am = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 12), toon('#dff1ff')); am.position.set(-2.0, Y + 0.1, -2.0); scene.add(am); const tp = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.03, 10), toon('#2d7dd2')); tp.position.set(-2.0, Y + 0.215, -2.0); scene.add(tp); }
    const pr = new THREE.Group(); pr.name = 'piringPisang'; pr.add(mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.025, 18), toon('#f4f4f4'))); for (let i = 0; i < (o.pisang ?? 2); i++) { const p2 = box(0.15, 0.04, 0.06, '#d9902a', [(i - 0.5) * 0.07, 0.03, (i - 0.5) * 0.06], { round: 0.02, rot: [0, 0.4 * i, 0] }); pr.add(p2); }
    pr.position.set(-1.05, Y + 0.012, -2.7); scene.add(pr);
    if (o.kantong) { const kt = new THREE.Group(); kt.add(box(0.34, 0.32, 0.22, '#f4f4f4', [0, 0.16, 0], { round: 0.05 })); kt.add(box(0.12, 0.08, 0.02, '#f1c40f', [0, 0.36, 0])); kt.position.set(-2.15, 0.47, -3.15); scene.add(kt); }
    for (let i = 0; i < 2; i++) { const ch = chair('#4a3a2a'); ch.position.set(1.4 + i * 1.2, 0, 0.6); ch.rotation.y = Math.PI + i; scene.add(ch); }
    const lalu = mobilJalan('#7f8c8d'); lalu.position.set(-20, 0, 4.5); scene.add(lalu);
    scene.userData.anim = (t) => { lalu.position.x = -20 + ((t * 3) % 40); };
    return {};
  },
  restoran(scene, o = {}) { // restoran pinggir jalan kota, malam: meja sudut berempat, lampu gantung hangat, jendela ke jalan
    scene.userData.clear = 0x111111;
    room(scene, { w: 12, d: 10, h: 4.0, wall: '#e9d6b8', floorMat: toon('#fff', { map: wood('#8a5a3a') }), ceil: '#3a2a20' });
    lights(scene, { sky: '#fff0dc', ground: '#5a4a40', hemi: 1.7, sun: '#ffe2c0', sunI: 0.8, sunPos: [3, 6, 5] });
    scene.add(box(12, 1.0, 0.06, '#6b4430', [0, 0.5, -4.97])); // lambri kayu
    const jc = document.createElement('canvas'); jc.width = 512; jc.height = 200; const j = jc.getContext('2d'); const jg = j.createLinearGradient(0, 0, 0, 200); jg.addColorStop(0, '#101a33'); jg.addColorStop(1, '#2b2440'); j.fillStyle = jg; j.fillRect(0, 0, 512, 200);
    for (let i = 0; i < 12; i++) { j.fillStyle = ['#1c2236', '#232a40', '#191e30'][i % 3]; j.fillRect(i * 44, 70 - (i % 4) * 14, 40, 130); for (let k = 0; k < 6; k++) { j.fillStyle = (i + k) % 3 ? '#ffd27a' : '#2a3048'; j.fillRect(i * 44 + 6 + (k % 2) * 16, 84 - (i % 4) * 14 + Math.floor(k / 2) * 22, 9, 12); } }
    j.fillStyle = '#ffeaa0'; for (let i = 0; i < 9; i++) { j.beginPath(); j.arc(20 + i * 58, 182, 6, 0, Math.PI * 2); j.fill(); }
    const jd = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(jc) })); jd.position.set(-1.6, 2.1, -4.95); scene.add(jd);
    for (const x of [-3.9, -1.6, 0.7]) scene.add(box(0.08, 1.9, 0.08, '#2a1d14', [x, 2.1, -4.93])); scene.add(box(4.7, 0.1, 0.1, '#2a1d14', [-1.6, 3.02, -4.93])); scene.add(box(4.7, 0.1, 0.1, '#2a1d14', [-1.6, 1.18, -4.93]));
    const meja = (x, z, lebar = 1.7) => { const dk = desk(lebar, 1.0, 0.92, '#7a4a2a'); dk.position.set(x, 0, z); scene.add(dk); };
    meja(-0.6, -3.0, 2.0); for (const [x, z, r] of [[-1.25, -2.25, Math.PI], [0.05, -2.25, Math.PI], [-1.25, -3.75, 0], [0.05, -3.75, 0]]) { const ch = chair('#5a3424'); ch.position.set(x, 0, z); ch.rotation.y = r; scene.add(ch); }
    for (const [x, z] of [[3.6, -3.0], [3.6, 0.4], [-3.6, 0.6]]) { meja(x, z, 1.4); for (const dz of [-0.75, 0.75]) { const ch = chair('#5a3424'); ch.position.set(x, 0, z + dz); ch.rotation.y = dz > 0 ? Math.PI : 0; scene.add(ch); } }
    for (const [x, z] of [[-0.6, -3.0], [3.6, -3.0], [3.6, 0.4], [-3.6, 0.6]]) { scene.add(box(0.02, 0.9, 0.02, '#222', [x, 3.55, z])); const kap = mesh(new THREE.ConeGeometry(0.32, 0.3, 18, 1, true), toon('#c08a3a', { side: THREE.DoubleSide })); kap.position.set(x, 3.0, z); scene.add(kap);
      const lm = new THREE.PointLight('#ffd9a8', x === -0.6 ? 2.2 : 2, 5, 1.5); lm.position.set(x, 2.8, z); scene.add(lm); const bl = mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe3a0' })); bl.position.set(x, 2.88, z); scene.add(bl); }
    scene.add(box(2.6, 1.1, 0.7, '#6b4430', [4.3, 0.55, 3.6], { round: 0.02 })); const ks = box(0.5, 0.3, 0.4, '#d9d9d9', [4.0, 1.25, 3.6], { round: 0.04 }); scene.add(ks); // kasir
    const papan = textPlane(2.4, 0.55, (c, w, h) => { c.fillStyle = '#3a2416'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd27a'; c.font = `900 ${h * 0.5}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RUMAH MAKAN SENJA', w / 2, h / 2 + 2); }); papan.position.set(3.0, 3.2, -4.95); scene.add(papan);
    const T = [-0.6, 1.0, -3.0]; // pusat meja sudut (tinggi permukaan ±0,97)
    const pos = { aldo: [-1.25, -2.6], gelly: [0.05, -2.6], stefan: [-1.25, -3.4], rialdi: [0.05, -3.4] };
    const piring = (x, z, isi, kosong) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.03, 20), toon('#f4f4f4'))); g.position.set(x, 0.985, z);
      if (!kosong) { if (isi === 'nasi') { const n = mesh(new THREE.SphereGeometry(0.12, 14, 10), toon('#c8813a')); n.scale.y = 0.55; n.position.y = 0.05; g.add(n); const tl = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 14), toon('#fff4d0')); tl.position.set(0.07, 0.1, 0.03); g.add(tl); }
        if (isi === 'mie') { for (let i = 0; i < 6; i++) g.add(box(0.2, 0.02, 0.02, '#e3b04b', [0, 0.04 + i * 0.012, -0.05 + i * 0.02], { rot: [0, i * 0.5, 0] })); }
        if (isi === 'steak') { g.children[0].material = toon('#2b2b2b'); g.add(box(0.2, 0.05, 0.13, '#6b3a1e', [0, 0.04, 0], { round: 0.03 })); g.add(box(0.06, 0.03, 0.06, '#e3b04b', [0.1, 0.04, 0.05])); } }
      else { g.add(box(0.1, 0.004, 0.04, '#c8813a', [0.03, 0.017, 0.02])); }
      scene.add(g); };
    const gelas = (x, z, warna, isi = 0.8) => { const g = mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.16, 12), new THREE.MeshToonMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.55 })); g.position.set(x, 1.05, z); scene.add(g); const c = mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.15 * isi, 12), toon(warna)); c.position.set(x, 0.975 + 0.075 * isi, z); scene.add(c); };
    if (o.makanan || o.kosong) { const k = !!o.kosong; piring(pos.aldo[0], pos.aldo[1], 'nasi', k); piring(pos.stefan[0], pos.stefan[1], 'nasi', k); piring(pos.gelly[0], pos.gelly[1], 'mie', k); piring(pos.rialdi[0], pos.rialdi[1], 'steak', k);
      gelas(pos.aldo[0] + 0.25, pos.aldo[1] + 0.05, '#8a4b20', k ? 0.25 : 0.85); gelas(pos.gelly[0] + 0.25, pos.gelly[1] + 0.05, '#f39c12', k ? 0.3 : 0.85); gelas(pos.stefan[0] - 0.25, pos.stefan[1] - 0.05, '#dff1ff', k ? 0.4 : 0.9);
      const sty = box(0.3, 0.12, 0.22, '#fbfbfb', [pos.rialdi[0] + 0.32, 1.04, pos.rialdi[1] - 0.12], { round: 0.02 }); sty.name = 'styrofoam'; scene.add(sty); }
    const pk = door('#5a3424'); pk.position.set(5.94, 0, 1.6); pk.rotation.y = -Math.PI / 2; scene.add(pk); // pintu keluar
    if (o.uang) { for (let i = 0; i < 3; i++) { const u = box(0.32, 0.01, 0.15, ['#4a9be0', '#5bae6b', '#4a9be0'][i], [-0.6 + (i - 1) * 0.05, 0.99 + i * 0.012, -3.0 + (i - 1) * 0.03], { rot: [0, i * 0.3 - 0.3, 0] }); scene.add(u); } }
    if (o.struk) { const mp = new THREE.Group(); mp.name = 'mapStruk'; mp.add(box(0.26, 0.015, 0.36, '#1d1d1d', [0, 0, 0])); mp.add(box(0.2, 0.004, 0.3, '#fbfbf5', [0, 0.01, 0])); for (let i = 0; i < 7; i++) mp.add(box(0.14, 0.002, 0.01, '#555', [0, 0.014, -0.11 + i * 0.035])); mp.position.set(-0.6, 0.985, -3.0); scene.add(mp); }
    return {};
  },
  warung(scene, o = {}) { // warung kelontong beratap seng di pinggir jalan: hujan deras / reda senja
    scene.userData.clear = 0x222222; const reda = !!o.reda;
    sky(scene, reda ? '#6a4a7a' : '#6b7884', reda ? '#f6a35c' : '#aab4bb');
    lights(scene, reda ? { sky: '#ffd7a8', ground: '#6a5a50', hemi: 1.5, sun: '#ffb070', sunI: 1.4, sunPos: [-8, 5, 6] } : { sky: '#c8d2da', ground: '#6a6a60', hemi: 1.7, sun: '#cfd6dc', sunI: 0.45, sunPos: [4, 9, 6] });
    if (reda) { const sun = new THREE.Mesh(new THREE.SphereGeometry(1.8, 20, 12), new THREE.MeshBasicMaterial({ color: '#ffd28a' })); sun.position.set(-22, 5, 26); scene.add(sun); for (let i = 0; i < 5; i++) { const cl = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#f2a58a', transparent: true, opacity: 0.6 })); cl.scale.set(5, 0.7, 1.5); cl.position.set(-30 + i * 9, 9 + (i % 2) * 2, 28); scene.add(cl); } }
    const g0 = mesh(new THREE.PlaneGeometry(60, 40), noOutline(toon(reda ? '#7a6a58' : '#5d6468')), { cast: false }); g0.rotation.x = -Math.PI / 2; scene.add(g0);
    const road = mesh(new THREE.PlaneGeometry(60, 5), noOutline(toon(reda ? '#4a4a50' : '#3a3e44')), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 5.2); scene.add(road);
    for (let i = 0; i < 9; i++) { const pd = mesh(new THREE.CircleGeometry(0.5 + (i % 3) * 0.3, 16), noOutline(flat(reda ? '#e9a46a' : '#8a96a2'))); pd.rotation.x = -Math.PI / 2; pd.position.set(-12 + i * 3.1, 0.02, 3.6 + (i % 3) * 1.1); scene.add(pd); }
    // bangunan warung
    scene.add(box(8, 3.0, 0.3, '#c9b48a', [0, 1.5, -2.8], { cast: true })); scene.add(box(0.3, 3.0, 2.2, '#c9b48a', [-4.0, 1.5, -1.8])); scene.add(box(0.3, 3.0, 2.2, '#c9b48a', [4.0, 1.5, -1.8]));
    scene.add(box(5.2, 1.0, 0.6, '#8b5a3c', [-0.6, 0.5, -1.55], { round: 0.02 })); // etalase
    const kaca = mesh(new THREE.BoxGeometry(5.0, 0.55, 0.5), new THREE.MeshToonMaterial({ color: '#cfe8f5', transparent: true, opacity: 0.45 })); kaca.position.set(-0.6, 1.28, -1.55); scene.add(kaca);
    for (let i = 0; i < 7; i++) { const tp = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.36, 12), new THREE.MeshToonMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.6 })); tp.position.set(-2.8 + i * 0.72, 1.76, -1.5); scene.add(tp);
      scene.add(box(0.24, 0.2, 0.24, ['#f1c40f', '#e67e22', '#f5d58a'][i % 3], [-2.8 + i * 0.72, 1.7, -1.5])); scene.add(box(0.34, 0.06, 0.34, '#c0392b', [-2.8 + i * 0.72, 1.97, -1.5])); }
    for (let r = 0; r < 3; r++) scene.add(box(3.6, 0.06, 0.5, '#7a5236', [-1.0, 1.2 + r * 0.6, -2.55])); for (let i = 0; i < 18; i++) scene.add(box(0.22, 0.32, 0.18, ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71'][i % 4], [-2.6 + (i % 6) * 0.6, 1.4 + Math.floor(i / 6) * 0.6, -2.5]));
    for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) scene.add(box(0.2, 0.13, 0.02, ['#5a3a22', '#c0392b', '#d4a017'][(k + j) % 3], [-2.9 + k * 0.5, 2.55 - j * 0.15, -1.15])); // kopi saset tergantung
    scene.add(box(4, 0.03, 0.03, '#666', [-1.65, 2.66, -1.15]));
    const bohlam = mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe08a' })); bohlam.position.set(-0.6, 2.55, -1.9); scene.add(bohlam); scene.add(box(0.02, 0.3, 0.02, '#333', [-0.6, 2.75, -1.9]));
    const bl = new THREE.PointLight('#ffcf7a', 5, 7, 1.4); bl.position.set(-0.6, 2.45, -1.7); scene.add(bl);
    const pintu = new THREE.Group(); pintu.name = 'pintu'; pintu.position.set(2.6, 0, -1.6); pintu.add(box(1.1, 2.4, 0.08, '#2a1d14', [0, 1.2, -0.05])); scene.add(pintu); // ambang pintu gelap ke dalam warung
    scene.add(box(1.3, 0.12, 0.1, '#5a3a24', [2.6, 2.45, -1.55])); scene.add(box(0.1, 2.45, 0.1, '#5a3a24', [2.0, 1.22, -1.55])); scene.add(box(0.1, 2.45, 0.1, '#5a3a24', [3.2, 1.22, -1.55]));
    const papan = textPlane(2.6, 0.5, (c, w, h) => { c.fillStyle = '#2f6d3c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * 0.55}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WARUNG BU SRI', w / 2, h / 2 + 2); }); papan.position.set(0, 2.85, -1.0); scene.add(papan);
    // atap seng bergelombang + tiang
    for (let i = 0; i < 26; i++) scene.add(box(0.32, 0.04, 2.6, i % 2 ? '#9aa3a8' : '#b6bec2', [-4.1 + i * 0.33, 2.95 - 0.0, -0.1], { rot: [0.2, 0, 0], cast: true }));
    for (const x of [-3.9, 3.9]) scene.add(box(0.12, 2.75, 0.12, '#5a3a24', [x, 1.37, 1.1]));
    // bangku kayu panjang di depan etalase
    scene.add(box(4.6, 0.08, 0.46, '#8b5a3c', [-0.6, 0.47, -0.85], { round: 0.02 })); for (const x of [-2.7, -0.6, 1.5]) for (const z of [-1.0, -0.7]) scene.add(box(0.07, 0.47, 0.07, '#5a3a24', [x, 0.235, z]));
    const kt = new THREE.Group(); kt.name = 'kantong'; kt.add(box(0.32, 0.3, 0.2, '#f4f4f4', [0, 0.16, 0], { round: 0.05 })); kt.add(box(0.12, 0.08, 0.02, '#e67e22', [0, 0.36, 0])); kt.position.set(1.35, 0.51, -0.85); kt.visible = !!o.kantong; scene.add(kt);
    // dua motor: Aldo (kanan, di bawah atap) & Stefan (sisi kiri warung)
    const mA = motor('#2d7dd2'); mA.name = 'motorAldo'; mA.position.set(3.0, 0, 0.55); mA.rotation.y = Math.PI; scene.add(mA); const PARKIR = [3.0, 0.55, Math.PI];
    const mS = motor('#c0392b'); mS.name = 'motorStefan'; mS.position.set(-5.2, 0, 0.2); scene.add(mS);
    // hujan: tirai tetesan dari tepi atap + garis hujan di jalan; reda: tetesan sesekali
    const hj = new THREE.Group(); hj.name = 'hujan'; const mat = new THREE.MeshBasicMaterial({ color: '#dfe9f2', transparent: true, opacity: reda ? 0.6 : 0.45 }); const N = reda ? 14 : 420; const R = [];
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.015, reda ? 0.06 : 0.45, 0.015), mat); const tepi = i < (reda ? 14 : 60); const x = tepi ? -4 + (i % 60) * 0.135 : -14 + Math.random() * 28, z = tepi ? 1.2 : 1.6 + Math.random() * 9; m.userData = { x, z, y0: Math.random() * 4, v: reda ? 3 : 9 + Math.random() * 3, top: tepi ? 2.6 : 6 }; R.push(m); hj.add(m); }
    scene.add(hj);
    const lalu = [mobilJalan('#27ae60'), mobilJalan('#f39c12'), mobilJalan('#7f8c8d')]; lalu.forEach((m, i) => { m.position.set(-20 + i * 14, 0, 4.4 + (i % 2) * 1.6); m.rotation.y = i % 2 ? Math.PI : 0; scene.add(m); }); // lalu lintas: mobil (bukan motor tanpa pengendara)
    scene.userData.anim = (t) => {
      for (const m of R) { const y = m.userData.top - ((m.userData.y0 + t * m.userData.v) % m.userData.top); m.position.set(m.userData.x, y, m.userData.z); }
      lalu.forEach((m, i) => { const dir = i % 2 ? -1 : 1; m.position.x = ((-20 + i * 14 + dir * t * 2.2) % 40 + 40) % 40 - 20; for (const w of m.userData.roda) w.rotation.y -= 0.1 * dir; });
      const dt0 = scene.userData.datang; // Aldo datang dari jalan lalu masuk ke parkiran warung (u 0..1)
      if (dt0) { const u = Math.max(0, Math.min(1, dt0.u0 + (dt0.u1 - dt0.u0) * Math.max(0, Math.min(1, (t - dt0.a) / (dt0.b - dt0.a)))));
        const P = (v) => v < 0.65 ? [-16 + (v / 0.65) * 15.5, 4.6] : (() => { const w = (v - 0.65) / 0.35, e = w * w * (3 - 2 * w); return [-0.5 + e * (PARKIR[0] + 0.5), 4.6 + e * (PARKIR[1] - 4.6)]; })();
        const [x, z] = P(u), [x2, z2] = P(Math.min(1, u + 0.01)); mA.position.set(x, 0, z); if (u < 0.995) mA.rotation.y = Math.atan2(-(z2 - z), x2 - x); else mA.rotation.y = mA.rotation.y; if (u < 0.99) for (const w of mA.userData.roda || []) w.rotation.z -= 0.35; }
      const mel = scene.userData.melaju; if (mel != null && t > mel) { const dt = t - mel, d2 = dt * dt * 0.6 + dt * 1.2; mA.position.x = 3.0 + d2; mS.position.x = -5.2 - d2; mA.position.z = 0.55 + Math.min(1, dt / 2) * 3.8; mS.position.z = 0.2 + Math.min(1, dt / 2) * 4.0; for (const mm of [mA, mS]) for (const w of mm.userData.roda || []) w.rotation.z -= 0.3; }
    };
    return {};
  },
  balkon(scene) { // balkon lantai dua sekolah menghadap langit senja
    scene.userData.clear = 0x222222;
    sky(scene, '#5a3d7a', '#f6a35c');
    lights(scene, { sky: '#ffd7a8', ground: '#7a5a50', hemi: 1.5, sun: '#ffb070', sunI: 1.7, sunPos: [-2, 4, -10] });
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffe2a0' })); sun.position.set(3, 3.2, -30); scene.add(sun);
    for (let i = 0; i < 6; i++) { const cl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#f7b2a0', transparent: true, opacity: 0.6 })); cl.scale.set(4 + i % 3, 0.5, 1); cl.position.set(-14 + i * 6, 6 + (i % 2) * 2, -32); scene.add(cl); }
    for (let i = 0; i < 14; i++) { const h = 2 + ((i * 7) % 5); scene.add(box(2.6, h, 2.6, ['#4a3550', '#3f2e48', '#55405a'][i % 3], [-18 + i * 2.8, h / 2 - 5, -18 - (i % 3) * 3])); }
    for (let i = 0; i < 8; i++) { const t = tree(3 + (i % 3)); t.position.set(-14 + i * 4, -5, -10 - (i % 2) * 2); scene.add(t); }
    scene.add(box(14, 0.3, 4, '#d6cfbd', [0, -0.15, 0.5])); scene.add(box(14, 4.5, 0.4, '#e8e2d0', [0, 2.25, 2.7]));
    const dr = door('#7b5236'); dr.position.set(3.5, 0, 2.48); dr.rotation.y = Math.PI; scene.add(dr);
    scene.add(box(14, 0.12, 0.12, '#5a5a5a', [0, 1.05, -1.4])); for (let i = 0; i < 15; i++) scene.add(box(0.06, 1.05, 0.06, '#5a5a5a', [-7 + i, 0.52, -1.4]));
    scene.add(box(14, 0.4, 0.25, '#cfc6b3', [0, 0.2, -1.45]));
    return {};
  },
  terasLab(scene) { // teras depan lab komputer: bangku kayu panjang, atap teras, halaman sekolah
    scene.userData.clear = 0x222222;
    sky(scene, '#a9d3ef', '#eef5f2');
    const ground = mesh(new THREE.PlaneGeometry(40, 40), noOutline(toon('#fff', { map: tiles('#c9c2b2', '#ada695', 14) })), { cast: false }); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    lights(scene, { sky: '#eaf4ff', ground: '#8f8a80', hemi: 1.7, sun: '#fff3dd', sunI: 1.5, sunPos: [-6, 10, 7] });
    scene.add(box(16, 4.4, 0.4, '#e8e2d0', [0, 2.2, -1.8], { cast: true })); scene.add(box(16, 0.9, 0.42, '#7a8f9c', [0, 0.45, -1.79]));
    const dr = door('#5f6f7a'); dr.position.set(3.6, 0, -1.58); scene.add(dr);
    for (const x of [-5.2, -2.6, 0.2]) { const w = windowPane(2.0, 1.3, '#bfe0f0'); w.position.set(x, 2.3, -1.58); scene.add(w); }
    const pl = textPlane(2.6, 0.5, (c, w, h) => { c.fillStyle = '#2f5d8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * 0.6}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LAB KOMPUTER', w / 2, h / 2 + 2); });
    pl.position.set(3.6, 3.5, -1.57); scene.add(pl);
    scene.add(box(16.4, 0.18, 3.4, '#b5543c', [0, 4.1, -0.2])); for (const x of [-7.4, -2.6, 2.4, 7.4]) scene.add(box(0.22, 4.0, 0.22, '#d9d2bf', [x, 2.0, 1.3]));
    scene.add(box(16, 0.12, 3.1, '#d6cfbd', [0, 0.06, -0.25], { cast: false }));
    // bangku kayu panjang (dudukan ±0,47)
    scene.add(box(5.8, 0.08, 0.48, '#8b5a3c', [0, 0.47, -0.62], { round: 0.02 })); scene.add(box(5.8, 0.42, 0.06, '#7a4e33', [0, 0.85, -0.9], { rot: [-0.12, 0, 0] }));
    for (const x of [-2.7, 0, 2.7]) for (const z of [-0.8, -0.45]) scene.add(box(0.07, 0.47, 0.07, '#5a3a24', [x, 0.235, z]));
    const bk = new THREE.Group(); bk.name = 'berkasBangku'; for (let i = 0; i < 4; i++) bk.add(box(0.34, 0.05, 0.26, ['#f2f2f2', '#f7e08a', '#a8d0f0', '#f2f2f2'][i], [1.6, 0.53 + i * 0.05, -0.68], { rot: [0, i * 0.1, 0] })); scene.add(bk); // tumpukan berkas
    for (let i = 0; i < 6; i++) { const t = tree(3.2 + (i % 3) * 0.6); t.position.set(-9 + i * 3.6, 0, 8 + (i % 2) * 2.5); scene.add(t); }
    scene.add(box(5, 2.6, 3, '#e6d3b3', [-6, 1.3, 13])); scene.add(box(5.4, 0.2, 3.4, '#a14b3a', [-6, 2.7, 13])); // kantin di kejauhan
    return {};
  },
  belakangKantin(scene) {
    scene.userData.clear = 0x222222;
    sky(scene, '#a9cfe9', '#eef4f2');
    const ground = mesh(new THREE.PlaneGeometry(30, 30), noOutline(toon('#fff', { map: tiles('#b9b2a4', '#9c9586', 10) })), { cast: false }); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    lights(scene, { sky: '#eaf4ff', ground: '#8f8a80', hemi: 1.6, sun: '#fff3dd', sunI: 1.6, sunPos: [-6, 10, 5] });
    const wall = box(14, 4.2, 0.4, '#d9c9a6', [0, 2.1, -3], { cast: true }); scene.add(wall);
    scene.add(box(14, 1.1, 0.42, '#9b8b6c', [0, 0.55, -2.99]));
    scene.add(box(14.6, 0.3, 1.4, '#a14b3a', [0, 4.3, -2.6]));
    const dr = door('#5f6f7a'); dr.position.set(-2.8, 0, -2.78); scene.add(dr);
    for (let i = 0; i < 3; i++) { const c = crate(['#2f7fc1', '#d9534f', '#f0ad4e'][i]); c.position.set(2.5 + (i % 2) * 0.1, i * 0.5, -2.3); c.rotation.y = i * 0.2; scene.add(c); }
    const c2 = crate('#2f7fc1'); c2.position.set(3.5, 0, -2.2); scene.add(c2);
    const bin = mesh(new THREE.CylinderGeometry(0.4, 0.35, 1.0, 16), toon('#3d8b5a')); bin.position.set(-4.5, 0.5, -2.2); scene.add(bin);
    const tg = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.8, 16), toon('#4a9be0')); tg.position.set(4.6, 0.4, -2.3); scene.add(tg);
    const tr = tree(3.2); tr.position.set(-6.2, 0, 1); scene.add(tr);
    const bench = new THREE.Group(); bench.add(box(2.6, 0.1, 0.5, '#8b5a3c', [0, 0.45, 0])); for (const x of [-1.15, 1.15]) bench.add(box(0.08, 0.45, 0.45, '#333', [x, 0.22, 0])); bench.position.set(0, 0, -2.2); scene.add(bench);
    return {};
  },
  gerbang(scene, o = {}) {
    scene.userData.clear = 0x222222;
    const sore = o.sore;
    sky(scene, sore ? '#f39a5b' : '#86bde6', sore ? '#ffe0b0' : '#e8f3f8');
    const ground = mesh(new THREE.PlaneGeometry(40, 40), noOutline(toon('#9a9a96')), { cast: false }); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const path = mesh(new THREE.PlaneGeometry(4, 40), noOutline(toon('#c4bba9')), { cast: false }); path.rotation.x = -Math.PI / 2; path.position.y = 0.01; scene.add(path);
    lights(scene, sore ? { sky: '#ffd2a1', ground: '#7a5a4a', hemi: 1.4, sun: '#ffb070', sunI: 1.8, sunPos: [-8, 4, 6], shadowSize: 12 } : { sky: '#eaf5ff', ground: '#8f8a80', hemi: 1.6, sunPos: [6, 10, 6], shadowSize: 12 });
    for (const s of [-1, 1]) {
      scene.add(box(0.9, 3.6, 0.9, '#e5ddc9', [s * 2.6, 1.8, 0], { round: 0.03 }));
      scene.add(box(1.1, 0.25, 1.1, '#9b3d33', [s * 2.6, 3.7, 0]));
      scene.add(box(6, 2.0, 0.35, '#e5ddc9', [s * 6.2, 1.0, 0]));
      const gate = new THREE.Group();
      for (let i = 0; i < 9; i++) gate.add(box(0.05, 2.1, 0.05, '#2c3e50', [i * 0.25, 1.15, 0]));
      gate.add(box(2.2, 0.08, 0.08, '#2c3e50', [1.0, 2.15, 0])); gate.add(box(2.2, 0.08, 0.08, '#2c3e50', [1.0, 0.25, 0]));
      gate.position.set(s * 2.1, 0, 0.2); gate.rotation.y = s > 0 ? Math.PI * 0.55 : -Math.PI * 0.55 + Math.PI; scene.add(gate);
    }
    const nm = textPlane(4.4, 0.7, (x, w, h) => { x.fillStyle = '#1f4e79'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `bold ${h * 0.55}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.name || 'SMAN 1 NYUATAN', w / 2, h / 2 + 4); });
    nm.position.set(0, 4.15, 0.46); scene.add(nm);
    scene.add(box(4.6, 0.12, 0.5, '#1f4e79', [0, 3.75, 0.25]));
    for (const [x, z] of [[-5, -4], [5.5, -3.5], [-8, 3], [8, 2], [-4, -9], [4, -10]]) { const t = tree(3 + (x % 3) * 0.3); t.position.set(x, 0, z); scene.add(t); }
    const bld = box(16, 5, 4, '#efe3c6', [0, 2.5, -14]); scene.add(bld);
    for (let i = -3; i <= 3; i++) { const w = windowPane(1.4, 1.2, '#9fc7dd'); w.position.set(i * 2.1, 3, -11.95); scene.add(w); }
    return {};
  },
  kelas(scene, o = {}) {
    scene.userData.clear = 0x222222;
    room(scene, { w: 13, d: 12, h: 4.8, wall: '#efe4c8', floorMat: toon('#fff', { map: terrazzo() }), trim: '#3f8a5c' });
    lights(scene, { sky: '#fffaf0', ground: '#9a8f7a', hemi: 1.7, sunI: 1.5, sunPos: [-7, 9, 5] });
    const pk = door('#7b5236'); pk.position.set(6.44, 0, -4.4); pk.rotation.y = -Math.PI / 2; scene.add(pk);
    const wb = box(4.4, 1.6, 0.06, '#fdfdfd', [0, 2.6, -5.95]); scene.add(wb); scene.add(box(4.6, 1.8, 0.04, '#9aa3a8', [0, 2.6, -5.97]));
    for (let i = 0; i < 3; i++) { const w = windowPane(1.8, 1.6, '#cbe7f4'); w.position.set(-6.45, 2.5, -3 + i * 2.6); w.rotation.y = Math.PI / 2; scene.add(w); }
    const clock = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24), toon('#fff')); clock.rotation.x = Math.PI / 2; clock.position.set(3.4, 3.7, -5.95); scene.add(clock);
    const bel = new THREE.Group(); bel.name = 'belSekolah'; bel.position.set(-3.6, 3.8, -5.85); const dome = mesh(new THREE.SphereGeometry(0.22, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon('#c0392b')); dome.rotation.x = Math.PI / 2; bel.add(dome);
    bel.add(box(0.12, 0.12, 0.1, '#555', [0, -0.3, 0.02])); bel.add(box(0.04, 0.1, 0.04, '#333', [0, -0.18, 0.08])); scene.add(bel);
    // mading / poster pemilihan
    scene.add(box(2.2, 1.4, 0.06, '#b07a4a', [6.45, 2.5, -2.5], { rot: [0, -Math.PI / 2, 0] }));
    const poster = textPlane(1.0, 1.25, (x, w, h) => { x.fillStyle = '#fff7e0'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0392b'; x.font = `bold ${w * 0.09}px Oswald`; x.textAlign = 'center'; x.fillText('PEMILIHAN', w / 2, h * 0.1); x.fillText('KETUA PANITIA', w / 2, h * 0.19); x.fillStyle = '#333'; x.font = `bold ${w * 0.07}px Oswald`; x.fillText('PENSI 2025', w / 2, h * 0.27); for (const [i, n] of ['ALDO', 'BAGAS'].entries()) { x.fillStyle = ['#9fd3f2', '#f4a6a6'][i]; x.fillRect(w * (0.1 + i * 0.45), h * 0.33, w * 0.35, h * 0.4); x.fillStyle = '#222'; x.fillText(n, w * (0.275 + i * 0.45), h * 0.82); } });
    poster.position.set(6.4, 2.5, -2.5); poster.rotation.y = -Math.PI / 2; poster.name = 'poster'; scene.add(poster);
    const desks = [];
    for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) {
      const dk = desk(1.9, 0.95, 1.02); dk.position.set(c * 3.2, 0, -2.2 + r * 2.3); dk.name = `meja_${c}_${r}`; scene.add(dk);
      for (const s of [-0.47, 0.47]) { const ch = chair(); ch.position.set(c * 3.2 + s, 0, -2.2 + r * 2.3 + 0.75); ch.rotation.y = Math.PI; ch.name = `kursi_${c}_${r}_${s < 0 ? 'L' : 'R'}`; scene.add(ch); }
      const p = paper(); p.position.set(c * 3.2 - 0.4, 0.965, -2.2 + r * 2.3 + 0.1); scene.add(p);
      desks.push([c * 3.2, -2.2 + r * 2.3]);
    }
    return { desks };
  },
  ruangGuru(scene, o = {}) {
    scene.userData.clear = 0x222222;
    room(scene, { w: 12, d: 11, h: 4.6, wall: '#e6ecdf', floorMat: toon('#fff', { map: tiles('#d9d4c8', '#bdb6a6', 6) }), trim: '#6a8caf' });
    lights(scene, { sky: '#f6fbff', ground: '#8d8f8a', hemi: 1.6, sunI: 1.4, sunPos: [5, 9, 6] });
    const dk = desk(2.8, 1.3, 0.95, '#7a5236'); dk.position.set(0, 0, -1.5); scene.add(dk);
    scene.add(box(2.7, 0.9, 0.06, '#6a4630', [0, 0.5, -0.88]));
    const mon = new THREE.Group(); mon.add(box(0.9, 0.55, 0.06, '#222', [0, 0.45, 0])); mon.add(box(0.8, 0.46, 0.02, noOutline(flat('#7fb2d9')), [0, 0.45, 0.035])); mon.add(box(0.1, 0.2, 0.1, '#222', [0, 0.1, 0]));
    mon.position.set(-0.8, 0.99, -1.8); mon.rotation.y = 0.3; scene.add(mon);
    for (let i = 0; i < 3; i++) scene.add(box(0.5, 0.06 + i * 0.01, 0.65, ['#f2f2f2', '#f7e08a', '#a8d0f0'][i], [0.8, 1.02 + i * 0.07, -1.5]));
    const ch = chair('#2c3e50'); ch.position.set(0, 0, -2.6); scene.add(ch);
    const cab = box(2.4, 2.6, 0.7, '#8d6e53', [3.6, 1.3, -5.1], { round: 0.03 }); scene.add(cab);
    for (let i = 0; i < 8; i++) scene.add(box(0.12, 0.5, 0.45, ['#c0392b', '#2980b9', '#27ae60', '#f39c12'][i % 4], [2.75 + i * 0.22, 2.2, -4.9]));
    const w = windowPane(2.6, 1.5, '#cfe8f6'); w.position.set(-2.2, 2.6, -5.45); scene.add(w);
    scene.add(box(1.6, 1.0, 0.05, '#fdfdfd', [-5.95, 2.6, -2], { rot: [0, Math.PI / 2, 0] }));
    const pt = plant(); pt.position.set(-5, 0, -4.5); scene.add(pt);
    const pg = door('#7a5236'); pg.position.set(5.94, 0, 1.5); pg.rotation.y = -Math.PI / 2; scene.add(pg);
    if (o.bk) { // ruang BK: papan nama, kursi siswa, cetakan tangkapan layar di meja
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#2f5d8a'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#fff'; x.font = '900 64px Nunito, sans-serif'; x.textAlign = 'center'; x.fillText('RUANG BK', 256, 88);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) })); pl.position.set(1.2, 3.7, -5.42); scene.add(pl);
      const cs = chair('#5a6a7a'); cs.position.set(0, 0, 0.1); cs.rotation.y = Math.PI; scene.add(cs);
      const kv = document.createElement('canvas'); kv.width = 256; kv.height = 360; const k = kv.getContext('2d'); k.fillStyle = '#fafafa'; k.fillRect(0, 0, 256, 360);
      k.fillStyle = '#5b2c83'; k.fillRect(14, 14, 228, 26); k.fillStyle = '#c9a27a'; k.fillRect(30, 52, 196, 210); k.fillStyle = '#e06666'; k.fillRect(90, 150, 80, 112); k.fillStyle = '#d8a06c'; k.beginPath(); k.arc(130, 125, 34, 0, Math.PI * 2); k.fill(); k.fillStyle = '#5a3a22'; k.fillRect(96, 88, 68, 26);
      k.fillStyle = '#fff'; k.fillRect(50, 215, 156, 24); k.fillStyle = '#111'; k.font = '800 15px Nunito, sans-serif'; k.textAlign = 'center'; k.fillText('konser tunggal', 128, 232);
      k.fillStyle = '#999'; for (let i = 0; i < 4; i++) k.fillRect(24, 280 + i * 18, 150 + (i % 2) * 50, 8);
      const kertas = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.59), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(kv) })); kertas.rotation.set(-Math.PI / 2, 0, Math.PI); kertas.position.set(0, 1.0, -1.05); scene.add(kertas);
    }
    return { mejaY: 1.0 };
  },
  toko(scene, o = {}) { // toko kelontong sore
    scene.userData.clear = 0x222222;
    room(scene, { w: 11, d: 10, h: 4.4, wall: '#f0dfc0', floorMat: toon('#fff', { map: tiles('#cbbfa8', '#ab9f88', 8) }) });
    lights(scene, { sky: '#ffe7c4', ground: '#7a6450', hemi: 1.5, sun: '#ffc98a', sunI: 1.5, sunPos: [-6, 6, 6] });
    scene.add(box(3.2, 1.0, 0.8, '#8b5a3c', [0, 0.5, -0.3], { round: 0.03 })); scene.add(box(3.3, 0.08, 0.9, '#6b4430', [0, 1.02, -0.3]));
    const kasir = box(0.5, 0.3, 0.4, '#d9d9d9', [o.dsp ? -1.35 : 0.9, 1.21, -0.3], { round: 0.04 }); scene.add(kasir);
    for (let r = 0; r < 4; r++) { scene.add(box(4.6, 0.08, 0.8, '#9c6b45', [0, 0.6 + r * 0.8, -4.5])); for (let i = 0; i < 9; i++) scene.add(box(0.35, 0.45, 0.4, ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#e67e22', '#9b59b6'][(i + r) % 6], [-2.0 + i * 0.5, 0.88 + r * 0.8, -4.45], { round: 0.04 })); }
    for (let i = 0; i < 4; i++) scene.add(box(0.5, 0.7, 0.5, ['#f39c12', '#16a085', '#c0392b', '#2980b9'][i], [-3.5 + (i % 2) * 0.6, 0.35 + Math.floor(i / 2) * 0.7, -2.5], { round: 0.05 }));
    const st = chair('#555'); st.position.set(0, 0, -1.3); scene.add(st);
    const sign = textPlane(2.4, 0.5, (x, w, h) => { x.fillStyle = '#c0392b'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `bold ${h * 0.6}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.nama || 'TOKO BERKAH', w / 2, h / 2 + 3); });
    sign.position.set(0, 3.7, -4.94); scene.add(sign);
    if (o.buku) { const bk = new THREE.Group(); bk.name = 'bukuMeja'; for (const sd of [-1, 1]) bk.add(box(0.26, 0.02, 0.34, '#fdfdf5', [sd * 0.13, 0, 0])); bk.add(box(0.54, 0.01, 0.36, '#2d7dd2', [0, -0.012, 0]));
      for (let i = 0; i < 10; i++) bk.add(box(0.2, 0.003, 0.012, '#1f3a93', [(i % 2 ? 1 : -1) * 0.13, 0.012, -0.14 + Math.floor(i / 2) * 0.07])); bk.position.set(-0.35, 1.075, -0.45); bk.visible = o.buku !== 'nanti'; scene.add(bk); }
    const win = windowPane(2, 1.4, '#ffd9a0'); win.position.set(5.45, 2.3, -1); win.rotation.y = -Math.PI / 2; scene.add(win);
    if (o.ibu) { // SEBENTAR | BU: pintu depan (dinding kiri) diganjal kursi, kantong belanja di lantai, gula, kursi Ibu, gelas air
      const pz = -1.6; scene.add(box(0.12, 2.5, 0.14, '#6b4430', [-5.42, 1.25, pz - 0.65])); scene.add(box(0.12, 2.5, 0.14, '#6b4430', [-5.42, 1.25, pz + 0.65])); scene.add(box(0.12, 0.14, 1.44, '#6b4430', [-5.42, 2.5, pz]));
      scene.add(box(0.04, 2.36, 1.2, o.luar || '#cfe3ee', [-5.47, 1.18, pz])); // cahaya luar
      const daun = new THREE.Group(); daun.name = 'daunPintuToko'; daun.add(box(0.06, 2.36, 1.2, '#8b5a3c', [0, 1.18, 0.6])); daun.add(box(0.07, 0.06, 0.16, '#d4af37', [0.05, 1.1, 1.05]));
      daun.position.set(-5.4, 0, pz - 0.6); daun.rotation.y = o.ibu === 'tutup' ? 0 : 1.15; scene.add(daun);
      if (o.ibu !== 'tutup' && !o.tanpaGanjal) { const kg = chair('#7a5a3a'); kg.name = 'kursiGanjal'; kg.position.set(-4.75, 0, pz + 0.55); kg.rotation.y = 0.9; kg.scale.setScalar(0.85); scene.add(kg); }
      const kantong = (nm, x, z, r) => { const g = new THREE.Group(); g.name = nm; g.add(box(0.42, 0.42, 0.26, '#f7f7f2', [0, 0.21, 0], { round: 0.06 }));
        for (const sd of [-1, 1]) g.add(box(0.03, 0.14, 0.03, '#f7f7f2', [sd * 0.1, 0.48, 0]));
        [['#f9f9f9', -0.1], ['#f1c40f', 0.05], ['#e74c3c', 0.13]].forEach(([cl, dx], i) => g.add(box(0.12, 0.14, 0.1, cl, [dx, 0.42 + i * 0.01, (i - 1) * 0.04])));
        g.position.set(x, 0, z); g.rotation.y = r; scene.add(g); return g; };
      if (o.kantong !== 0) { kantong('kantong1', 1.5, -3.5, 0.3); if (o.kantong !== 1) kantong('kantong2', 2.6, -2.15, -0.4); }
      if (o.kursiIbu) { const ki = chair('#3d6b5a'); ki.name = 'kursiIbu'; ki.position.set(-3.0, 0, 0.8); ki.rotation.y = Math.PI / 2; scene.add(ki); }
      const hpK = phone(); hpK.name = 'hpKasir'; hpK.position.set(-0.6, 1.075, -0.15); hpK.rotation.set(-Math.PI / 2, 0, 0.3); hpK.visible = false; scene.add(hpK);
      const gl = glass('#cfe8f5'); gl.name = 'gelasAir'; gl.position.set(1.3, 1.07, -0.35); gl.visible = !o.dsp; scene.add(gl);
    }
    if (o.dsp) { // DATANG SEBAGAI PEMBELI: rak kecil di samping kasir, barang belanjaan, kantong, uang di meja, lampu malam
      const rk = new THREE.Group(); rk.add(box(0.5, 1.3, 0.9, '#9c6b45', [0, 0.65, 0])); for (let r = 0; r < 3; r++) { rk.add(box(0.52, 0.04, 0.92, '#7a5236', [0.02, 0.4 + r * 0.4, 0]));
        for (let i = 0; i < 4; i++) rk.add(box(0.2, 0.24, 0.16, r === 1 ? '#fbfbf5' : ['#f1c40f', '#e74c3c', '#e67e22'][(i + r) % 3], [0.1, 0.54 + r * 0.4, -0.32 + i * 0.21])); }
      rk.position.set(-1.35, 0, -1.4); scene.add(rk);
      const bm = new THREE.Group(); bm.name = 'barangMeja'; bm.add(box(0.18, 0.12, 0.26, '#fbfbf5', [-0.25, 0.06, 0])); bm.add(box(0.12, 0.05, 0.1, '#2d7dd2', [-0.25, 0.125, 0]));
      for (let i = 0; i < 5; i++) bm.add(box(0.2, 0.04, 0.14, '#e74c3c', [0.08, 0.02 + i * 0.042, (i % 2) * 0.02])); bm.position.set(-0.2, 1.06, -0.1); bm.visible = !!o.dsp.barang; scene.add(bm);
      const kt = new THREE.Group(); kt.name = 'kantongMeja'; kt.add(box(0.5, 0.3, 0.3, '#f2f2ec', [0, 0.15, 0], { round: 0.08 })); for (const sd of [-1, 1]) kt.add(box(0.04, 0.16, 0.16, '#f2f2ec', [sd * 0.16, 0.36, 0], { round: 0.02 }));
      kt.add(box(0.2, 0.06, 0.14, '#e74c3c', [0.06, 0.31, 0.02])); kt.add(box(0.14, 0.1, 0.12, '#fbfbf5', [-0.1, 0.33, -0.02])); kt.add(box(0.2, 0.05, 0.14, '#e74c3c', [0.06, 0.36, -0.03])); kt.position.set(-0.75, 1.06, -0.2); kt.visible = !!o.dsp.kantong; scene.add(kt);
      const um = box(0.17, 0.006, 0.085, '#2f6fb5', [0.35, 1.067, 0.0]); um.name = 'uangMeja'; um.visible = !!o.dsp.uang; scene.add(um);
      const km = new THREE.Group(); km.name = 'kembaliMeja'; km.add(box(0.17, 0.006, 0.085, '#2e8b57', [0, 0, 0])); km.add(box(0.17, 0.006, 0.085, '#8b6f47', [0.02, 0.007, 0.01])); km.add(box(0.17, 0.006, 0.085, '#7a5aa8', [-0.01, 0.014, -0.01]));
      km.position.set(-0.15, 1.067, 0.0); km.visible = !!o.dsp.kembali; scene.add(km);
      const lmp = new THREE.PointLight('#fff1d0', 3.2, 9, 1.4); lmp.position.set(0, 3.6, 0.2); scene.add(lmp); scene.add(box(0.9, 0.06, 0.14, '#fdfdf5', [0, 4.3, 0.2]));
    }
    return {};
  },
  kafe(scene) {
    scene.userData.clear = 0x222222;
    room(scene, { w: 12, d: 11, h: 4.6, wall: '#e7d3bd', floorMat: toon('#fff', { map: wood('#8f6243') }), ceil: '#3b2e2a' });
    lights(scene, { sky: '#ffe2bf', ground: '#5a4030', hemi: 1.4, sun: '#ffd29a', sunI: 1.3, sunPos: [3, 8, 5] });
    const lamp = new THREE.PointLight('#ffc070', 5, 8, 1.6); lamp.position.set(0, 3.4, 0); scene.add(lamp);
    const shade = mesh(new THREE.ConeGeometry(0.45, 0.4, 20, 1, true), toon('#2c2c2c', { side: THREE.DoubleSide })); shade.position.set(0, 3.6, 0); scene.add(shade);
    const top = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 32), toon('#5d4033')); top.position.y = 0.92; scene.add(top);
    scene.add(box(0.12, 0.9, 0.12, '#222', [0, 0.45, 0]));
    for (const [x, z, r] of [[-1.15, 0, Math.PI / 2], [1.15, 0, -Math.PI / 2], [0, -1.15, 0], [0, 1.15, Math.PI]]) { const c = chair('#3d6b5a'); c.position.set(x, 0, z); c.rotation.y = r; scene.add(c); }
    for (const [x, z] of [[-0.3, 0.2], [0.35, -0.2], [0.1, 0.4]]) { const g = glass('#c58b5a'); g.position.set(x, 0.96, z); scene.add(g); }
    // hiasan bendera warna-warni + lampu tali
    for (let i = 0; i < 14; i++) { const f = mesh(new THREE.ConeGeometry(0.16, 0.36, 3), toon(['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#e67e22'][i % 5])); f.rotation.x = Math.PI; f.position.set(-4.5 + i * 0.7, 3.5 - Math.sin(i / 13 * Math.PI) * 0.4, -5.3); scene.add(f); }
    for (let i = 0; i < 10; i++) { const b = mesh(new THREE.SphereGeometry(0.06, 8, 6), flat('#ffe29a')); b.position.set(-5.2 + i * 1.1, 3.9 - Math.sin(i / 9 * Math.PI) * 0.3, -4.0); scene.add(b); }
    const art = textPlane(2.2, 0.6, (x, w, h) => { x.fillStyle = '#2d2420'; x.fillRect(0, 0, w, h); x.fillStyle = '#f5d48a'; x.font = `bold ${h * 0.55}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('KOPI SENJA', w / 2, h / 2 + 3); });
    art.position.set(2.8, 2.6, -5.45); scene.add(art);
    const pt = plant(); pt.position.set(-4.8, 0, -4.4); scene.add(pt);
    const win = windowPane(2.4, 1.6, '#ffcf95'); win.position.set(-5.95, 2.3, 0); win.rotation.y = Math.PI / 2; scene.add(win);
    return {};
  },
  lobi(scene, o = {}) {
    scene.userData.clear = 0x222222;
    room(scene, { w: 14, d: 12, h: 5, wall: '#efe7d6', floorMat: toon('#fff', { map: tiles('#e3ddd0', '#c9c2b2', 6) }), trim: '#1f4e79' });
    lights(scene, { sky: '#fffaf0', ground: '#9a8f7a', hemi: 1.7, sunI: 1.4, sunPos: [5, 10, 7] });
    const cab = new THREE.Group(); cab.add(box(2.2, 0.5, 0.8, '#6b4430', [0, 0.25, 0]));
    cab.add(box(2.2, 2.0, 0.8, noOutline(toon('#cfe8f4', { transparent: true, opacity: 0.35 })), [0, 1.5, 0], { cast: false }));
    for (const x of [-1.08, 1.08]) cab.add(box(0.06, 2.0, 0.82, '#888', [x, 1.5, 0])); cab.add(box(2.2, 0.06, 0.82, '#888', [0, 2.5, 0])); cab.add(box(2.1, 0.04, 0.7, '#ddd', [0, 1.3, 0]));
    if (o.adaPiala) { const pp = piala(); pp.position.set(0, 1.32, 0); cab.add(pp); }
    cab.position.set(0, 0, -5.4); scene.add(cab);
    const ban = textPlane(4.0, 0.7, (x, w, h) => { x.fillStyle = '#1f4e79'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `bold ${h * 0.5}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SMAN 1 NYUATAN', w / 2, h / 2 + 3); });
    ban.position.set(0, 3.9, -5.95); scene.add(ban);
    const spk = mesh(new THREE.ConeGeometry(0.25, 0.4, 16, 1, true), toon('#ddd', { side: THREE.DoubleSide })); spk.position.set(4.5, 3.9, -5.7); spk.rotation.x = Math.PI / 2; scene.add(spk);
    for (const x of [-4.5, 4.5]) { const pt = plant(); pt.position.set(x, 0, -5.3); scene.add(pt); }
    const dr = door('#7b5236'); dr.position.set(-6.95, 0, -1); dr.rotation.y = Math.PI / 2; scene.add(dr);
    return {};
  },
  gudang(scene, o = {}) {
    scene.userData.clear = 0x111111;
    room(scene, { w: 10, d: 9, h: 4.2, wall: '#9c8f7c', floorMat: toon('#fff', { map: tiles('#7d7468', '#6a6156', 5) }), ceil: '#5a5248' });
    lights(scene, { sky: '#fff1d0', ground: '#4a4038', hemi: 1.4, sunI: 1.1, sunPos: [2, 8, 4] });
    const bulb = new THREE.PointLight('#ffd890', 5, 9, 1.5); bulb.position.set(0, 3.6, 0); scene.add(bulb);
    for (let i = 0; i < 5; i++) { const c = crate(['#8b5a3c', '#6b4430', '#9c6b45'][i % 3]); c.position.set(-4 + (i % 3) * 0.9, Math.floor(i / 3) * 0.5, -4); scene.add(c); }
    for (let i = 0; i < 6; i++) { const k = kalengCat(); k.position.set(2.5 + (i % 3) * 0.35, 0, -3.8 + Math.floor(i / 3) * 0.35); scene.add(k); }
    const ember = mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.35, 16), toon('#3b7dd8')); ember.position.set(-1.5, 0.18, 2.5); scene.add(ember);
    if (o.spanduk) { const sp = textPlane(5.0, 1.0, (x, w, h) => { x.fillStyle = '#c0392b'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe9a8'; x.font = `bold ${h * 0.45}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TERIMA KASIH, PAK EKO!', w / 2, h / 2 + 3); }); sp.position.set(0, 2.9, -4.45); scene.add(sp); }
    const dr = door('#5a4a3a'); dr.position.set(4.95, 0, 1.5); dr.rotation.y = -Math.PI / 2; scene.add(dr);
    return {};
  },
  lapangan(scene, o = {}) {
    scene.userData.clear = 0x222222;
    sky(scene, '#86bde6', '#e8f3f8');
    const g = mesh(new THREE.PlaneGeometry(60, 60), noOutline(toon('#7fb069')), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    const court = mesh(new THREE.PlaneGeometry(14, 10), noOutline(toon('#c9b48f')), { cast: false }); court.rotation.x = -Math.PI / 2; court.position.y = 0.01; scene.add(court);
    lights(scene, { sky: '#eaf5ff', ground: '#6f8a5a', hemi: 1.6, sunPos: [6, 10, 6], shadowSize: 12 });
    const bld = box(20, 5, 4, '#efe3c6', [0, 2.5, -10]); scene.add(bld);
    for (let i = -4; i <= 4; i++) { const w = windowPane(1.4, 1.2, '#9fc7dd'); w.position.set(i * 2.1, 3, -7.95); scene.add(w); }
    const pole = box(0.08, 6, 0.08, '#ccc', [6, 3, -6]); scene.add(pole);
    const fl = textPlane(1.2, 0.8, (x, w, h) => { x.fillStyle = '#d62828'; x.fillRect(0, 0, w, h / 2); x.fillStyle = '#fff'; x.fillRect(0, h / 2, w, h / 2); }); fl.position.set(6.62, 5.5, -6); scene.add(fl);
    if (o.spanduk) { const sp = textPlane(5.0, 1.0, (x, w, h) => { x.fillStyle = '#c0392b'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe9a8'; x.font = `bold ${h * 0.45}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TERIMA KASIH, PAK EKO!', w / 2, h / 2 + 3); }); sp.position.set(0, 3.2, -7.9); scene.add(sp); }
    return {};
  },
  kamar(scene, o = {}) { // kamar tidur: meja belajar + laptop, kasur, jendela malam
    scene.userData.clear = 0x111111;
    room(scene, { w: 9, d: 8, h: 4.2, wall: '#d9e4ee', floorMat: toon('#fff', { map: wood('#9c7250') }), ceil: '#e8edf2' });
    lights(scene, { sky: '#cfe0ff', ground: '#4a4050', hemi: 1.2, sun: '#9fb7ff', sunI: 0.7, sunPos: [-3, 6, 4] });
    const lamp = new THREE.PointLight('#ffd9a0', o.sore ? 0.55 : 2.0, 6, 1.6); lamp.position.set(-1.0, 1.9, -3.2); scene.add(lamp);
    const dk = desk(1.8, 0.9, 0.92, '#a0704c'); dk.position.set(-1.5, 0, -3.3); scene.add(dk);
    const ch = chair('#3b5b8a'); ch.name = 'kursiBelajar'; ch.position.set(-1.5, 0, -2.45); ch.rotation.y = Math.PI; scene.add(ch);
    if (o.kursiBalik) { ch.rotation.y = 0; ch.position.z = -2.2; } // kursi diputar menghadap ke kamar (bicara ke kamera)
    if (o.sore) { const sl = new THREE.PointLight('#ffb36b', 1.6, 7, 1.4); sl.position.set(-3.6, 2.4, -1); scene.add(sl); }
    // laptop (layar = canvas)
    const lp = new THREE.Group(); lp.add(box(0.7, 0.03, 0.48, '#9aa0a6', [0, 0.015, 0]));
    const c = document.createElement('canvas'); c.width = 512; c.height = 320; const tex = new THREE.CanvasTexture(c);
    const scr = new THREE.Group(); scr.position.set(0, 0.03, -0.23); scr.rotation.x = -0.25; lp.add(scr);
    scr.add(box(0.7, 0.45, 0.025, '#5f656b', [0, 0.225, 0])); const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.4), flat('#fff', { map: tex })); sm.position.set(0, 0.225, 0.014); scr.add(sm);
    lp.position.set(-1.5, 0.96, -3.35); scene.add(lp);
    if (o.buku) { lp.visible = false; // meja belajar: dua buku catatan sekolah terbuka + buku rekap stok toko
      const bukuT = (x, z, r, warna, isi) => { const g = new THREE.Group(); g.position.set(x, 0.975, z); g.rotation.y = r; for (const sd of [-1, 1]) { g.add(box(0.2, 0.02, 0.28, '#fdfdf5', [sd * 0.1, 0, 0])); g.add(box(0.21, 0.01, 0.29, warna, [sd * 0.1, -0.013, 0])); }
        for (let i = 0; i < 6; i++) g.add(box(0.15, 0.003, 0.01, isi, [(i % 2 ? 1 : -1) * 0.1, 0.012, -0.1 + Math.floor(i / 2) * 0.08])); scene.add(g); };
      bukuT(-1.95, -3.3, 0.1, '#2d7dd2', '#1f3a93'); bukuT(-1.4, -3.35, -0.15, '#27ae60', '#1f3a93'); bukuT(-0.85, -3.25, 0.2, '#8b5a3c', '#444');
      const lbl = textPlane(0.24, 0.05, (c, w, h) => { c.fillStyle = '#f7e08a'; c.fillRect(0, 0, w, h); c.fillStyle = '#333'; c.font = `800 ${h * 0.7}px Nunito`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('STOK TOKO', w / 2, h / 2); }); lbl.rotation.x = -Math.PI / 2; lbl.position.set(-0.85, 0.99, -3.42); scene.add(lbl); }
    scene.userData.layar = { ctx: c.getContext('2d'), tex };
    if (o.rakMeja) { // rak buku kecil di ujung kiri meja + buku catatan biru (diambil Aldo)
      scene.add(box(0.03, 0.42, 0.34, '#7a5236', [-2.87, 1.17, -3.58])); scene.add(box(0.03, 0.42, 0.34, '#7a5236', [-1.8, 1.17, -3.58])); scene.add(box(1.1, 0.03, 0.34, '#7a5236', [-2.335, 1.39, -3.58])); scene.add(box(1.1, 0.4, 0.02, '#8a6244', [-2.335, 1.17, -3.75]));
      const bn = new THREE.Group(); bn.name = 'bukuRak'; bn.add(box(0.03, 0.29, 0.22, '#2d7dd2', [0, 0, 0])); bn.add(box(0.022, 0.27, 0.205, '#fdfdf5', [0, 0, 0.012])); bn.position.set(-1.9, 1.11, -3.56); scene.add(bn); }
    if (o.kameraMeja) { lp.visible = false; // ponsel di tripod mini menghadap kursi meja (kamera rekam Harita)
      const tr = new THREE.Group(); tr.name = 'kameraMeja'; for (let i = 0; i < 3; i++) { const a = i * 2.094; const lg = box(0.014, 0.3, 0.014, '#2b2b2b', [Math.sin(a) * 0.06, 0.14, Math.cos(a) * 0.06], { rot: [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25] }); tr.add(lg); }
      tr.add(box(0.03, 0.12, 0.03, '#2b2b2b', [0, 0.34, 0])); const hp = new THREE.Group(); hp.position.y = 0.46; hp.add(box(0.1, 0.19, 0.014, '#1d1f24', [0, 0, 0])); hp.add(box(0.014, 0.014, 0.004, '#555', [0.025, 0.06, 0.009])); tr.add(hp);
      tr.position.set(-0.85, 0.96, -3.45); scene.add(tr); }
    if (o.kursiTamu) { const kt = chair('#c2703d'); kt.name = 'kursiTamu'; kt.position.set(-0.72, 0, -2.55); kt.rotation.y = Math.PI + 0.85; scene.add(kt); }
    const dl = mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.06, 12), toon('#333')); dl.position.set(-0.85, 0.99, -3.5); scene.add(dl);
    scene.add(box(0.05, 0.5, 0.05, '#333', [-0.85, 1.25, -3.5]));
    for (let i = 0; i < 6; i++) scene.add(box(0.12, 0.32, 0.25, ['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8e44ad', '#16a085'][i], [-2.75 + i * 0.13, 1.12, -3.6]));
    // kasur
    scene.add(box(1.6, 0.4, 3.0, '#6b4430', [2.4, 0.2, -1.6], { round: 0.03 })); scene.add(box(1.5, 0.18, 2.9, '#f4f1ea', [2.4, 0.49, -1.6], { round: 0.06 }));
    scene.add(box(0.9, 0.16, 0.45, '#ffffff', [2.4, 0.66, -2.75], { round: 0.07 })); scene.add(box(1.6, 1.0, 0.12, '#6b4430', [2.4, 0.9, -3.15]));
    const sel = box(1.55, 0.1, 1.9, '#4a76b8', [2.4, 0.62, -0.95], { round: 0.04 }); sel.name = 'selimut'; scene.add(sel);
    const win = windowPane(1.8, 1.4, o.sore ? '#f2b37a' : '#1d2b4f'); win.position.set(-4.45, 2.3, -1); win.rotation.y = Math.PI / 2; scene.add(win);
    const moon = mesh(new THREE.SphereGeometry(0.15, 12, 8), flat('#f4f1c8')); moon.position.set(-4.43, 2.6, -1.3); if (!o.sore) scene.add(moon);
    const pr = door('#6b4430'); pr.position.set(4.44, 0, 1.8); pr.rotation.y = -Math.PI / 2; scene.add(pr);
    if (o.hujan || o.reda) { // jendela malam: hujan (tetesan mengalir) atau reda (tetesan diam memantulkan lampu)
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 200; const x = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); pl.rotation.y = Math.PI / 2;
      // daun jendela berengsel (engsel di sisi z = -0,1), membuka ke dalam kamar; di baliknya pemandangan malam
      const piv = new THREE.Group(); piv.name = 'daunJendela'; piv.position.set(-4.45, 2.3, -0.1); scene.add(piv);
      win.position.set(0, 0, -0.9); piv.add(win); pl.position.set(0.05, 0, -0.9); piv.add(pl);
      const vc = document.createElement('canvas'); vc.width = 256; vc.height = 200; const v = vc.getContext('2d'); const vg = v.createLinearGradient(0, 0, 0, 200); vg.addColorStop(0, '#0f1a38'); vg.addColorStop(1, '#2a3a66'); v.fillStyle = vg; v.fillRect(0, 0, 256, 200);
      for (let i = 0; i < 40; i++) { v.fillStyle = 'rgba(255,255,255,0.8)'; v.fillRect((i * 67) % 256, (i * 29) % 110, 1.5, 1.5); }
      v.fillStyle = '#141b2e'; for (let i = 0; i < 9; i++) v.fillRect(i * 30, 140 - (i % 3) * 18, 28, 80); for (let i = 0; i < 16; i++) { v.fillStyle = ['#ffd27a', '#ffeaa0'][i % 2]; v.fillRect(6 + (i * 37) % 250, 150 + (i * 13) % 40, 4, 4); }
      const view = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.35), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(vc) })); view.position.set(-4.47, 2.3, -1); view.rotation.y = Math.PI / 2; scene.add(view);
      scene.userData.setJendela = (k) => { piv.rotation.y = -0.6 * k; }; scene.userData.setJendela(o.terbuka ? 1 : 0);
      const R = [...Array(40)].map((_, i) => ({ x: (i * 53) % 256, y: (i * 97) % 200, r: 1.5 + (i % 4), v: 18 + (i % 5) * 9 })), L = [...Array(14)].map((_, i) => ({ x: 10 + (i * 71) % 236, y: 120 + (i * 37) % 70, c: ['#ffd27a', '#ffeaa0', '#9fd0ff'][i % 3] }));
      scene.userData.anim = (t) => { x.clearRect(0, 0, 256, 200); x.fillStyle = 'rgba(20,30,60,0.35)'; x.fillRect(0, 0, 256, 200);
        for (const l of L) { x.fillStyle = l.c; x.globalAlpha = 0.5; x.beginPath(); x.arc(l.x, l.y, 5, 0, Math.PI * 2); x.fill(); } x.globalAlpha = 1;
        for (const d of R) { const y = o.hujan ? (d.y + t * d.v) % 210 : d.y; x.fillStyle = 'rgba(220,235,255,0.75)'; x.beginPath(); x.arc(d.x, y, d.r, 0, Math.PI * 2); x.fill();
          if (o.hujan) { x.strokeStyle = 'rgba(220,235,255,0.35)'; x.lineWidth = d.r * 0.8; x.beginPath(); x.moveTo(d.x, y - d.r * 6); x.lineTo(d.x, y); x.stroke(); } else { x.fillStyle = 'rgba(255,220,140,0.9)'; x.fillRect(d.x - 0.6, y - 0.6, 1.2, 1.2); } }
        if (o.hujan) { x.strokeStyle = 'rgba(200,215,240,0.25)'; x.lineWidth = 1; for (let i = 0; i < 30; i++) { const xx = (i * 37 + t * 40) % 256, yy = (i * 61 + t * 300) % 220; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx - 3, yy + 14); x.stroke(); } }
        tex.needsUpdate = true; };
      if (o.hpMeja) { const hp = phone(); hp.name = 'hpMeja'; hp.position.set(-1.05, 0.98, -3.05); hp.rotation.set(-Math.PI / 2, 0, 0.4); scene.add(hp); }
    }
    if (o.nikita) { // kamar Nikita: lampu hangat, lampu tumblr, poster, kucing, ponsel bersandar di tumpukan buku
      if (!o.gelap) { const hl = new THREE.PointLight('#ffcf8f', 2.6, 8, 1.2); hl.position.set(-0.6, 3.3, 0.6); scene.add(hl); }
      for (let i = 0; i < 12; i++) { const m = mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: o.gelap ? '#6b5a30' : (i % 2 ? '#ffe27a' : '#fff4c0') })); m.position.set(0.9 + i * 0.3, 2.75 - Math.sin(i / 11 * Math.PI) * 0.25, -3.9); scene.add(m); }
      scene.add(box(0.9, 1.1, 0.03, noOutline(flat('#c06c84')), [-2.6, 2.5, -3.95])); scene.add(box(0.7, 0.9, 0.03, noOutline(flat('#9fc6e8')), [3.6, 2.4, -3.95]));
      const rug = mesh(new THREE.CircleGeometry(1.1, 24), noOutline(toon('#d9a5b3'))); rug.rotation.x = -Math.PI / 2; rug.position.set(0.6, 0.012, -1.0); scene.add(rug);
      if (o.tirai) scene.add(box(0.12, 2.0, 2.2, '#7a4a6a', [-4.35, 2.3, -1]));
      if (o.ukuleleSudut) { const u = ukulele(); u.position.set(-3.75, 0.2, -3.55); u.rotation.set(-0.25, 0.6, 0.15); scene.add(u); }
      if (!o.tanpaHp) {
        for (let i = 0; i < 7; i++) scene.add(box(0.5 - (i % 3) * 0.04, 0.08, 0.36 - (i % 2) * 0.03, ['#c0392b', '#2980b9', '#27ae60', '#f1c40f', '#8e44ad', '#e67e22', '#16a085'][i], [0.25, 0.04 + i * 0.08, -1.25], { rot: [0, i * 0.12 - 0.3, 0] }));
        const hp = phone(); hp.name = 'hpRekam'; hp.position.set(0.18, 0.56 + 0.24, -1.25); hp.rotation.set(0, Math.PI / 2, 0); hp.rotateX(-0.22); scene.add(hp);
      }
      const k = kucing({ bangun: o.kucingBangun }); k.position.set(o.kucingBangun ? 0.75 : 1.05, 0, o.kucingBangun ? -0.6 : -0.35); k.rotation.y = o.kucingBangun ? 1.3 : 0.4; scene.add(k);
    }
    if (o.lara) { // kamar Lara: dinding merah muda pucat, poster, lampu tumblr, karpet bulat, buku tugas matematika
      const hl = new THREE.PointLight('#ffd0b0', 2.2, 8, 1.2); hl.position.set(-0.6, 3.3, 0.6); scene.add(hl);
      for (let i = 0; i < 12; i++) { const m = mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffe27a' : '#ffd1e0' })); m.position.set(-3.4 + i * 0.3, 3.0 - Math.sin(i / 11 * Math.PI) * 0.25, -3.95); scene.add(m); }
      scene.add(box(0.9, 1.1, 0.03, noOutline(flat('#e48aa6')), [-2.6, 2.4, -3.95])); scene.add(box(0.7, 0.9, 0.03, noOutline(flat('#b8d8f0')), [0.4, 2.3, -3.95]));
      const rug = mesh(new THREE.CircleGeometry(1.1, 24), noOutline(toon('#f2b6c6'))); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.012, -1.2); scene.add(rug);
      lp.visible = false;
      const bt = new THREE.Group(); bt.name = 'bukuTugas'; for (const sd of [-1, 1]) { bt.add(box(0.26, 0.02, 0.34, '#fdfdf5', [sd * 0.13, 0, 0])); }
      bt.add(box(0.54, 0.01, 0.36, '#e48aa6', [0, -0.012, 0])); for (let i = 0; i < 8; i++) bt.add(box(0.2, 0.003, 0.012, '#1f3a93', [(i % 2 ? 1 : -1) * 0.13, 0.012, -0.13 + Math.floor(i / 2) * 0.08]));
      bt.position.set(-1.5, 0.975, -3.2); scene.add(bt);
      const cm = camilan(); cm.name = 'camilanMeja'; cm.position.set(-0.95, 1.08, -3.15); cm.rotation.set(0, -0.3, 0); cm.visible = !!o.camilanMeja; scene.add(cm);
    }
    if (o.lemari) { // lemari pakaian di dinding kiri (dekat pintu kamar), celengan ayam di atasnya
      const lm = new THREE.Group(); lm.add(box(0.6, 1.9, 1.2, '#8a5a3a', [0, 0.95, 0], { round: 0.02 })); lm.add(box(0.02, 1.7, 0.02, '#5a3a24', [0.31, 1.0, 0]));
      for (const z of [-0.12, 0.12]) lm.add(box(0.03, 0.14, 0.03, '#d9c07a', [0.32, 1.05, z])); lm.position.set(-4.15, 0, 1.5); scene.add(lm);
      const cg = celengan(); cg.name = 'celenganLemari'; cg.position.set(-4.1, 2.05, 1.5); cg.rotation.y = Math.PI / 2; scene.add(cg);
      scene.add(box(0.7, 0.9, 0.03, noOutline(flat('#3d6b8f')), [0.4, 2.3, -3.95]));
    }
    return {};
  },
  angkringan(scene, o = {}) { // AKU | TALANGIN: angkringan pinggir jalan siang — terpal, meja panjang + bangku, gerobak angkringan, jalan kampung
    scene.userData.clear = 0x9fc8e8; sky(scene, '#8fc3ea', '#eef5f8');
    lights(scene, { sky: '#fff4dc', ground: '#8a7a62', hemi: 1.6, sun: '#fff0c8', sunI: 1.5, sunPos: [-5, 9, 6] });
    const g0 = mesh(new THREE.PlaneGeometry(40, 30), noOutline(toon('#b9a07a')), { cast: false }); g0.rotation.x = -Math.PI / 2; scene.add(g0);
    const road = mesh(new THREE.PlaneGeometry(40, 4.5), noOutline(toon('#5d6166')), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 5.6); scene.add(road);
    for (let i = 0; i < 10; i++) scene.add(box(1.4, 0.012, 0.16, '#e8e8e0', [-18 + i * 4, 0.02, 5.6], { cast: false }));
    // tembok & rumah di belakang
    scene.add(box(30, 2.4, 0.3, '#d9c7a4', [0, 1.2, -6.6])); for (let i = 0; i < 5; i++) { const x = -10 + i * 5; scene.add(box(4.2, 3.2, 2, ['#e8d3a8', '#cfe0c8', '#f0c8a0', '#d8d0e8', '#e8e0c0'][i], [x, 1.6, -8.2])); scene.add(box(4.6, 0.3, 2.4, '#8a4a3a', [x, 3.3, -8.2])); scene.add(box(0.9, 0.9, 0.05, '#9fd0ee', [x - 1, 1.8, -7.18])); }
    for (const x of [-6.5, 6.8]) { scene.add(box(0.3, 2.6, 0.3, '#6b4a2a', [x, 1.3, -5.6])); const d = mesh(new THREE.SphereGeometry(1.4, 14, 10), toon('#4f8f45')); d.position.set(x, 3.2, -5.6); scene.add(d); }
    // terpal di atas meja + tiang bambu
    for (let i = 0; i < 8; i++) scene.add(box(0.8, 0.04, 4.6, i % 2 ? '#e67e22' : '#2e86c1', [-2.8 + i * 0.8, 2.75, -1.8], { cast: true }));
    for (const [x, z] of [[-3.1, 0.4], [3.1, 0.4], [-3.1, -4.0], [3.1, -4.0]]) scene.add(box(0.1, 2.75, 0.1, '#c9a35a', [x, 1.37, z]));
    // meja panjang + dua bangku
    scene.add(box(2.6, 0.07, 0.9, '#a5713f', [0, 0.76, -1.2], { round: 0.02 })); for (const dx of [-1.2, 1.2]) for (const dz of [-0.38, 0.38]) scene.add(box(0.06, 0.76, 0.06, '#5a3a22', [dx, 0.38, -1.2 + dz]));
    for (const dz of [-0.68, 0.68]) { scene.add(box(2.6, 0.07, 0.36, '#8b5a3c', [0, 0.44, -1.2 + dz], { round: 0.02 })); for (const dx of [-1.15, 1.15]) scene.add(box(0.06, 0.44, 0.3, '#4a2e1a', [dx, 0.22, -1.2 + dz])); }
    const nasi = (x, z) => { const g = new THREE.Group(); g.add(box(0.16, 0.06, 0.12, '#c9a46b', [0, 0.03, 0])); g.add(box(0.17, 0.005, 0.03, '#5e8f3a', [0, 0.062, 0])); g.position.set(x, 0.8, z); scene.add(g); };
    for (const [x, z] of [[-0.55, -1.35], [0.3, -1.35], [0.8, -1.05]]) { const pl = plate(); pl.position.set(x, 0.8, z); scene.add(pl); }
    nasi(-0.35, -1.3); nasi(0.5, -1.32); for (const x of [-0.1, 0.65]) { const gl = glass('#c0703a'); gl.position.set(x, 0.8, -1.45); scene.add(gl); }
    for (let i = 0; i < 4; i++) scene.add(box(0.02, 0.01, 0.24, '#7a4a22', [0.95 + i * 0.04, 0.83, -1.3], { rot: [0, 0.2, 0] })); // tusuk sate
    // gerobak angkringan
    const gx = 1.9, gz = -4.4; scene.add(box(2.3, 0.85, 0.95, '#7a4a28', [gx, 0.75, gz], { round: 0.03 })); scene.add(box(2.4, 0.06, 1.05, '#5a3a20', [gx, 1.2, gz]));
    for (const dx of [-0.8, 0.8]) { const w = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 18), toon('#3a2a1a')); w.rotation.x = Math.PI / 2; w.position.set(gx + dx, 0.32, gz + 0.5); scene.add(w); }
    for (const dx of [-1.1, 1.1]) for (const dz of [-0.45, 0.45]) scene.add(box(0.06, 1.3, 0.06, '#5a3a20', [gx + dx, 1.85, gz + dz]));
    scene.add(box(2.6, 0.06, 1.3, '#c0392b', [gx, 2.5, gz], { rot: [0.08, 0, 0] }));
    for (let i = 0; i < 3; i++) { const t = mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.3, 14), toon('#b8b8b0')); t.position.set(gx - 0.8 + i * 0.32, 1.38, gz - 0.15); scene.add(t); } // ceret/teko di arang
    for (let i = 0; i < 9; i++) nasi(gx + 0.1 + (i % 3) * 0.2, gz + 0.1 + Math.floor(i / 3) * 0.14 - 0.15 + 0.01); [].forEach.call([], () => {});
    for (let i = 0; i < 4; i++) { const j = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 12), toon(['#e8c070', '#d86a4a', '#f0e0b0', '#9ac070'][i], { transparent: true, opacity: 0.85 })); j.position.set(gx + 0.85, 1.34, gz - 0.3 + i * 0.2); scene.add(j); }
    const papan = textPlane(1.9, 0.38, (c, w, h) => { c.fillStyle = '#f4d03f'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2210'; c.font = `900 ${h * 0.6}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ANGKRINGAN', w / 2, h / 2 + 2); });
    papan.position.set(gx, 0.85, gz + 0.48); scene.add(papan);
    if (o.kursiUjung) {
      const ch = chair('#3d7a9a'); ch.name = 'kursiUjung'; ch.scale.set(0.8, 1, 0.8); ch.position.set(-1.95, 0, -1.2); ch.rotation.y = Math.PI / 2; scene.add(ch);
      const tas = new THREE.Group(); tas.name = 'tasAldo'; tas.add(box(0.42, 0.34, 0.2, '#2c3e66', [0, 0.17, 0], { round: 0.05 })); tas.add(box(0.3, 0.12, 0.03, '#1d2a48', [0, 0.12, 0.11])); tas.add(box(0.2, 0.04, 0.04, '#1d2a48', [0, 0.37, 0]));
      if (o.tas === 'bangku') tas.position.set(-1.2, 0.48, -1.95); else { tas.position.set(-1.95, 0.5, -1.2); tas.rotation.y = Math.PI / 2; } scene.add(tas);
      const gl = esGelas(); gl.name = 'gelasMeja'; gl.position.set(-1.15, 0.8, -1.05); gl.visible = !!o.gelasMeja; scene.add(gl); }
    return {};
  },
  kantinSekolah(scene, o = {}) { // kantin SMAN 1 NYUATAN: deretan kios, papan nama, meja panjang + bangku, murid lain di latar
    scene.userData.clear = 0x222222;
    room(scene, { w: 14, d: 12, h: 4.4, wall: '#f1e3c4', floorMat: toon('#fff', { map: tiles('#d8cdb8', '#b9ad96', 14) }), ceil: '#efe8da' });
    lights(scene, { sky: '#fff4e0', ground: '#8f8070', hemi: 1.7, sun: '#fff1d6', sunI: 1.2, sunPos: [-5, 9, 6] });
    // kios di dinding belakang
    const kios = [['NASI GORENG', '#c0392b'], ['BAKSO', '#2d7dd2'], ['ES & JUS', '#27ae60'], ['GORENGAN', '#e67e22']];
    kios.forEach(([nm, w], i) => { const x = -4.5 + i * 3.0;
      scene.add(box(2.6, 1.0, 0.7, '#a0704c', [x, 0.5, -5.3], { round: 0.02 })); scene.add(box(2.6, 0.06, 0.75, '#e8e2d6', [x, 1.03, -5.3]));
      scene.add(box(2.7, 0.5, 0.1, w, [x, 3.0, -5.6])); const lb = textPlane(2.5, 0.42, (c, W, H) => { c.fillStyle = w; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = `900 ${H * 0.6}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, W / 2, H / 2); }); lb.position.set(x, 3.0, -5.54); scene.add(lb);
      for (let k = 0; k < 4; k++) { const pl = plate(); pl.position.set(x - 0.9 + k * 0.6, 1.07, -5.25); scene.add(pl); } });
    const nm = textPlane(5.6, 0.7, (c, W, H) => { c.fillStyle = '#1f4e79'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = `900 ${H * 0.55}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KANTIN • SMAN 1 NYUATAN', W / 2, H / 2); });
    nm.position.set(0, 3.85, -5.95); scene.add(nm);
    // meja panjang + bangku (meja utama di tengah, dua meja latar)
    const meja = (x, z, isi) => { scene.add(box(2.6, 0.07, 0.9, '#c98b4e', [x, 0.76, z], { round: 0.02 })); for (const dx of [-1.2, 1.2]) for (const dz of [-0.38, 0.38]) scene.add(box(0.06, 0.76, 0.06, '#2b2b2b', [x + dx, 0.38, z + dz]));
      for (const dz of [-0.68, 0.68]) { if (o.kursiLara && x === 0 && dz > 0) continue; scene.add(box(2.6, 0.07, 0.36, '#8b5a3c', [x, 0.44, z + dz], { round: 0.02 })); for (const dx of [-1.15, 1.15]) scene.add(box(0.06, 0.44, 0.3, '#2b2b2b', [x + dx, 0.22, z + dz])); }
      if (isi) for (const [dx, dz] of isi) { const pl = plate(); pl.position.set(x + dx, 0.8, z + dz); scene.add(pl); const gl = glass('#f5b041'); gl.position.set(x + dx + 0.3, 0.8, z + dz - 0.1); scene.add(gl); } };
    meja(0, -1.2, [[-0.55, -0.15], [0.55, -0.15]]); meja(-4.6, -2.6, [[-0.5, 0], [0.6, 0.1]]); meja(4.6, -2.6, [[0.2, 0]]);
    if (o.kursiLara) { const ch = chair('#3d7a9a'); ch.name = 'kursiLara'; ch.scale.set(0.8, 1, 0.8); ch.position.set(-0.55, 0, o.kursiLara === 'tarik' ? -0.45 : 0.0); ch.rotation.y = Math.PI; scene.add(ch); }
    if (o.kursiUjung) { // AKU | TALANGIN: kursi kosong di ujung meja (menghadap +x), tas Aldo di kursi / di bangku, gelas es Gelly di meja
      const ch = chair('#3d7a9a'); ch.name = 'kursiUjung'; ch.scale.set(0.8, 1, 0.8); ch.position.set(-1.95, 0, -1.2); ch.rotation.y = Math.PI / 2; scene.add(ch);
      const tas = new THREE.Group(); tas.name = 'tasAldo'; tas.add(box(0.42, 0.34, 0.2, '#2c3e66', [0, 0.17, 0], { round: 0.05 })); tas.add(box(0.3, 0.12, 0.03, '#1d2a48', [0, 0.12, 0.11])); tas.add(box(0.2, 0.04, 0.04, '#1d2a48', [0, 0.37, 0]));
      if (o.tas === 'bangku') tas.position.set(-1.2, 0.48, -1.95); else { tas.position.set(-1.95, 0.5, -1.2); tas.rotation.y = Math.PI / 2; } scene.add(tas);
      const gl = esGelas(); gl.name = 'gelasMeja'; gl.position.set(-1.15, 0.8, -1.05); gl.visible = !!o.gelasMeja; scene.add(gl); }
    // properti meja (SALDO | KEBERANIAN): ponsel Eki, uang 15 ribu, amplop Lara berisi kertas terlipat
    const hpM = phone(); hpM.name = 'hpMejaK'; hpM.position.set(o.hpMeja === 'justin' ? 0.3 : -0.35, 0.81, -1.0); hpM.rotation.set(-Math.PI / 2, 0, 0.2); hpM.visible = !!o.hpMeja; scene.add(hpM);
    const uang = new THREE.Group(); uang.name = 'uangMeja'; uang.add(box(0.3, 0.004, 0.14, '#8e6bbf', [0, 0, 0])); uang.add(box(0.3, 0.004, 0.14, '#b98b4a', [0.06, 0.005, 0.05], { rot: [0, 0.3, 0] }));
    uang.position.set(-0.4, 0.805, -0.95); uang.visible = !!o.uang; scene.add(uang);
    const amp = new THREE.Group(); amp.name = 'amplopMeja'; amp.add(box(0.36, 0.06, 0.24, '#d9c49a', [0, 0.03, 0])); if (o.amplop === 'buka') for (let i = 0; i < 5; i++) amp.add(box(0.26, 0.012, 0.16, ['#fdfdf5', '#f3efe2'][i % 2], [0.02 * (i % 2), 0.075 + i * 0.014, 0.04], { rot: [0, (i - 2) * 0.12, 0] }));
    amp.position.set(-0.6, 0.8, -0.85); amp.rotation.y = Math.PI + 0.15; amp.visible = !!o.amplop; scene.add(amp);
    // SAYANG | TAPI BOKEK (stb1): isi amplop = selembar sepuluh ribu + tumpukan struk; buku matematika Eki/Lara/Justin
    const struk = new THREE.Group(); struk.name = 'strukMeja'; for (let i = 0; i < 9; i++) struk.add(box(0.09, 0.004, 0.2, i % 3 ? '#fbfbf2' : '#f2efe2', [-0.3 + (i * 37 % 7) * 0.07, 0.003 + i * 0.003, -0.12 + (i * 53 % 5) * 0.05], { rot: [0, (i * 0.7) % 1.6 - 0.8, 0] }));
    const u10 = box(0.3, 0.004, 0.14, '#8e6bbf', [0.25, 0.03, 0.05], { rot: [0, 0.5, 0] }); struk.add(u10);
    struk.position.set(-0.45, 0.805, -1.05); struk.visible = !!o.struk && o.struk !== 'nanti'; scene.add(struk);
    const buku = (nm, x, z, r, warna, isi) => { const g = new THREE.Group(); g.name = nm; for (const sd of [-1, 1]) g.add(box(0.26, 0.02, 0.34, '#fdfdf5', [sd * 0.135, 0.012, 0])); g.add(box(0.55, 0.012, 0.36, warna, [0, 0, 0]));
      if (isi) for (let i = 0; i < 8; i++) g.add(box(0.18, 0.003, 0.012, '#34495e', [-0.135, 0.024, -0.12 + i * 0.035])); g.position.set(x, 0.81, z); g.rotation.y = r; scene.add(g); return g; };
    if (o.buku) { const be = buku('bukuEki', -0.55, -1.42, Math.PI, '#c0392b', true); be.visible = o.buku !== 'nanti'; if (o.buku === 'tengah') { be.position.set(-0.05, 0.81, -1.15); be.rotation.y = Math.PI / 2; }
      buku('bukuLara', -0.75, -0.92, 0.1, '#2d7dd2', false); const bj = buku('bukuJustin', 1.0, -1.5, Math.PI - 0.2, '#27ae60', true); bj.name = 'bukuJustin'; }
    // murid lain di latar (siluet sederhana, murah)
    [[-5.1, -3.28, '#f4f4f4'], [-4.1, -3.28, '#f4f4f4'], [4.4, -3.28, '#f4f4f4'], [-3.2, -4.4, '#f4f4f4']].forEach(([x, z, c], i) => { const og = orangSederhana(c, ['#c98a52', '#e0b07e', '#b07040', '#d8a06c'][i]); og.position.set(x, 0, z); og.rotation.y = i === 3 ? Math.PI : 0; og.scale.setScalar(0.85); scene.add(og); });
    return {};
  },
  jalan(scene, o = {}) { // jalan aspal/tanah, pemandangan di grup 'gerak' (digeser untuk ilusi melaju)
    scene.userData.clear = 0x222222;
    const hujan = !!o.hujan; sky(scene, hujan ? '#5d6b78' : (o.sore ? '#f3a96b' : '#8fc3ea'), hujan ? '#9aa5ad' : '#eef4f2');
    lights(scene, hujan ? { sky: '#c8d2da', ground: '#7a7a6a', hemi: 2.0, sun: '#cfd6dc', sunI: 0.5, shadowSize: 14 } : { sky: '#eaf5ff', ground: '#7a8a5a', hemi: 1.6, sunPos: [6, 10, 6], shadowSize: 14 });
    const g0 = mesh(new THREE.PlaneGeometry(200, 60), noOutline(toon(o.tanah ? '#6f8f45' : '#7fb069')), { cast: false }); g0.rotation.x = -Math.PI / 2; scene.add(g0);
    const gerak = new THREE.Group(); gerak.name = 'gerak'; scene.add(gerak);
    for (let k = -1; k <= 1; k++) {
      const road = mesh(new THREE.PlaneGeometry(40, 5), noOutline(toon(o.tanah ? '#8a6a45' : '#55585c')), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(k * 40, 0.01, 0); gerak.add(road);
      if (!o.tanah) for (let i = 0; i < 10; i++) gerak.add(box(1.6, 0.012, 0.15, noOutline(flat('#f2f2f2')), [k * 40 - 18 + i * 4, 0.02, 0], { cast: false }));
      else for (let i = 0; i < 6; i++) { const pd = mesh(new THREE.CircleGeometry(0.6 + (i % 3) * 0.3, 14), noOutline(flat('#5a4a35'))); pd.rotation.x = -Math.PI / 2; pd.position.set(k * 40 - 16 + i * 6.5, 0.02, (i % 2 ? 1 : -1) * 1.2); gerak.add(pd); }
      for (let i = 0; i < 8; i++) for (const sd of [-1, 1]) {
        if (o.kelapa) { const t = new THREE.Group(); t.add(box(0.28, 5, 0.28, '#8a6a45', [0, 2.5, 0])); for (let j = 0; j < 6; j++) { const l = box(2.2, 0.08, 0.5, '#4f9a4f', [Math.cos(j) * 0.9, 5, Math.sin(j) * 0.9], { rot: [0, j, -0.35] }); t.add(l); }
          t.position.set(k * 40 - 18 + i * 5 + (sd > 0 ? 2 : 0), 0, sd * (5 + (i % 3))); gerak.add(t); }
        else { const t = tree(3); t.position.set(k * 40 - 18 + i * 5 + (sd > 0 ? 2.5 : 0), 0, sd * (6 + (i % 3))); gerak.add(t); }
      }
    }
    if (o.bukit) for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(12 + i * 2, 16, 10), noOutline(toon('#6aa36a'))); b.scale.y = 0.45; b.position.set(-30 + i * 16, -2, -40); scene.add(b); }
    scene.userData.gerakSpeed = o.speed ?? 0;
    // motor
    (o.motors || []).forEach(([x, z, color, name], i) => { const m = motor(color); m.position.set(x, 0, z); m.name = name || 'motor' + (i + 1); scene.add(m); });
    if (o.gubuk) { const gb = new THREE.Group(); for (const [x, z] of [[-1.4, -2.2], [1.4, -2.2], [-1.4, 0.2], [1.4, 0.2]]) gb.add(box(0.15, 2.9, 0.15, '#6b4a2f', [x, 1.45, z]));
      gb.add(box(3.6, 0.12, 3.2, '#7a5a3a', [0, 2.95, -1.0], { rot: [0.12, 0, 0], cast: false })); gb.add(box(3.2, 0.1, 0.9, '#8a6a45', [0, 0.45, -2.1])); gb.position.set(0, 0, -2.2); scene.add(gb); }
    if (o.motorTua) { const m = motor('#4a5a3a', true); m.name = 'motorTua'; m.position.set(2.6, 0, 0.6); m.rotation.y = Math.PI; scene.add(m);
      const sl = new THREE.SpotLight('#fff2c0', 30, 18, 0.5, 0.5); sl.position.set(0, 1.05, 0); m.add(sl); sl.target.position.set(-6, 0, 0); m.add(sl.target); }
    if (hujan) { const drops = []; const dm = noOutline(flat('#cfe3f2', { transparent: true, opacity: 0.55 }));
      for (let i = 0; i < 420; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.45, 0.02), dm); d.position.set((Math.random() - 0.5) * 22, Math.random() * 9, (Math.random() - 0.5) * 16 + 2); scene.add(d); drops.push(d); }
      scene.userData.hujan = drops; }
    return {};
  },
  bengkel(scene, o = {}) {
    scene.userData.clear = 0x222222; sky(scene, o.pagi ? '#8fc3ea' : '#c9a37a', o.pagi ? '#eef4f2' : '#f3dcc0');
    lights(scene, { sky: '#fff1dc', ground: '#6a5a4a', hemi: 1.5, sun: '#ffd9a6', sunI: 1.2, sunPos: [5, 8, 6], shadowSize: 12 });
    const g0 = mesh(new THREE.PlaneGeometry(60, 60), noOutline(toon('#8a7a62')), { cast: false }); g0.rotation.x = -Math.PI / 2; scene.add(g0);
    const b = new THREE.Group(); b.add(box(8, 3.6, 0.2, '#9c7250', [0, 1.8, -3.5])); for (const x of [-4, 4]) b.add(box(0.2, 3.6, 4, '#9c7250', [x, 1.8, -1.6]));
    b.add(box(8.6, 0.15, 4.6, '#6b4a2f', [0, 3.7, -1.5], { rot: [0.08, 0, 0] })); scene.add(b);
    const nm = textPlane(4.0, 0.7, (x, w, h) => { x.fillStyle = '#c0392b'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `bold ${h * 0.55}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BENGKEL MOTOR', w / 2, h / 2 + 3); });
    nm.position.set(0, 3.25, 0.62); scene.add(nm); scene.add(box(4.2, 0.8, 0.1, '#7a2a20', [0, 3.25, 0.55]));
    for (let i = 0; i < 5; i++) { const tr = mesh(new THREE.TorusGeometry(0.32, 0.1, 10, 18), toon('#1d1d1d')); tr.position.set(-3.2, 0.12 + i * 0.2, -2.8); tr.rotation.x = Math.PI / 2; scene.add(tr); }
    scene.add(box(2.4, 1.6, 0.1, '#5a4030', [2.2, 1.8, -3.35])); for (let i = 0; i < 6; i++) scene.add(box(0.08, 0.5, 0.06, '#9aa0a6', [1.3 + i * 0.35, 1.9, -3.28]));
    scene.add(box(3.2, 0.12, 0.6, '#8b5a3c', [0, 0.45, -1.6])); for (const x of [-1.4, 1.4]) scene.add(box(0.1, 0.45, 0.5, '#333', [x, 0.22, -1.6]));
    if (o.motor5) for (let i = 0; i < 5; i++) { const m = motor(['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#4a5a3a'][i], i === 4); m.position.set(-4 + i * 2, 0, 2.6); m.rotation.y = -Math.PI / 2; scene.add(m); }
    return {};
  },
  bazar(scene, o = {}) { // lapangan Market Day: stan kelas 11 (kiri) & Boba Sultan kelas 12 (kanan)
    scene.userData.clear = 0x222222; sky(scene, '#7fbde8', '#f4f0e0');
    const g = mesh(new THREE.PlaneGeometry(80, 80), noOutline(toon('#cdb88f')), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    lights(scene, { sky: '#fff6dd', ground: '#a58c5f', hemi: 1.7, sun: '#fff0c0', sunI: 2.0, sunPos: [3, 12, 6], shadowSize: 16 });
    scene.add(box(30, 6, 4, '#efe3c6', [0, 3, -12])); for (let i = -6; i <= 6; i++) { const w = windowPane(1.4, 1.2, '#9fc7dd'); w.position.set(i * 2.2, 3.4, -9.95); scene.add(w); }
    const s11 = stan(o.gabung ? 'ES TEH BOBA SULTAN JUMBO' : 'ES TEH JUMBO 11', '#2e8b57', -2.6); scene.add(s11);
    const s12 = stan('BOBA SULTAN', '#8e44ad', 2.6); scene.add(s12);
    const mb = mesinBoba(); mb.position.set(2.0, 0.99, -0.9); mb.name = 'mesinBoba'; scene.add(mb);
    const tm = termos(); tm.position.set(-3.6, 0.99, -0.9); scene.add(tm);
    for (let i = 0; i < 6; i++) scene.add(box(0.14, 0.16, 0.14, noOutline(toon('#eef6fb', { transparent: true, opacity: 0.8 })), [-2.7 + (i % 3) * 0.18, 1.07 + Math.floor(i / 3) * 0.16, -0.85]));
    if (o.cooler !== false) for (const x of [3.4, 4.1]) { const cb = coolerBox(); cb.position.set(x, 0, -0.4); scene.add(cb); }
    if (o.gabung) { const sp = textPlane(4.6, 0.8, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#111'; c.font = `bold ${h * 0.42}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ES TEH BOBA SULTAN JUMBO · Rp7.000', w / 2, h / 2 + 3); });
      sp.position.set(0, 3.25, -0.3); scene.add(sp); }
    // pos satpam + termometer
    const pos = new THREE.Group(); pos.add(box(1.8, 2.6, 1.6, '#d9d2c3', [0, 1.3, 0], { round: 0.03 })); pos.add(box(2.1, 0.15, 1.9, '#9b3d33', [0, 2.7, 0]));
    const th = textPlane(0.35, 0.8, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e74c3c'; c.fillRect(w * 0.4, h * 0.15, w * 0.2, h * 0.65); c.beginPath(); c.arc(w / 2, h * 0.85, w * 0.22, 0, Math.PI * 2); c.fill(); });
    th.position.set(-0.4, 1.6, 0.81); pos.add(th); pos.position.set(-8, 0, -4); scene.add(pos);
    // antrean di depan stan
    const nA = o.antre ?? 0;
    for (let i = 0; i < nA; i++) { const target = o.antreDi === 11 ? -2.6 : o.antreDi === 0 ? 0 : 2.6; const c = (i % 2 ? CAST_REF.siswi : CAST_REF.siswa)(i * 3 + 2, { name: null }); c.root.position.set(target + Math.sin(i * 1.3) * 0.25, 0, 0.6 + i * 0.85); c.root.rotation.y = Math.PI; c.applyPose({}); c.setFace(i % 3 ? 'netral' : 'senyum', i); scene.add(c.root); }
    if (o.panggung) { scene.add(box(5, 0.8, 3, '#7a5a3a', [0, 0.4, -6.5])); const sp = textPlane(4.5, 0.7, (c, w, h) => { c.fillStyle = '#1f4e79'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `bold ${h * 0.5}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MARKET DAY SMAN 1 NYUATAN', w / 2, h / 2 + 3); }); sp.position.set(0, 3.2, -7.9); scene.add(sp); }
    if (o.motorEs) { const m = motor('#2980b9'); m.position.set(-6.0, 0, 1.6); m.name = 'motorEs'; scene.add(m); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.2, 10, 8), noOutline(toon('#e8f6ff', { transparent: true, opacity: 0.85 }))); b.position.set(-6.4 + i * 0.25, 1.0 - (i % 2) * 0.15, 1.6 + (i % 2 ? 0.25 : -0.25)); scene.add(b); } }
    return {};
  },
  parkiran12(scene, o = {}) {
    scene.userData.clear = 0x222222; sky(scene, '#8fc3ea', '#eef4f2');
    const g = mesh(new THREE.PlaneGeometry(60, 60), noOutline(toon('#a9a49a')), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    lights(scene, { sky: '#eaf5ff', ground: '#8f8a80', hemi: 1.6, sunPos: [6, 10, 6], shadowSize: 12 });
    scene.add(box(16, 4.5, 0.4, '#efe3c6', [0, 2.25, -4])); scene.add(box(16, 0.8, 0.42, '#3f8a5c', [0, 0.4, -3.99]));
    const dr = door('#7b5236'); dr.position.set(-1.5, 0, -3.78); scene.add(dr);
    const nm = textPlane(1.6, 0.4, (c, w, h) => { c.fillStyle = '#1f5f8b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `bold ${h * 0.6}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('XII IPS 1', w / 2, h / 2 + 2); });
    nm.position.set(-1.5, 3.3, -3.77); scene.add(nm);
    const mb = mobil(); mb.position.set(4.2, 0, -0.6); scene.add(mb); const mbb = mesinBoba(); mbb.position.set(1.9, 0, -0.1); scene.add(mbb);
    const sp = textPlane(3.2, 0.8, (c, w, h) => { c.fillStyle = '#8e44ad'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe066'; c.font = `bold ${h * 0.55}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BOBA SULTAN', w / 2, h / 2 + 3); });
    sp.position.set(-0.3, 1.65, -1.6); scene.add(sp);
    return {};
  },
  busDalam(scene, o = {}) { // interior bus: depan = -z, kursi baris z=-5+r*1.6 (x ±1.0/±1.9), bangku belakang z=4.6; pohon lewat di jendela
    scene.userData.clear = 0x222222; sky(scene, '#8fc3ea', '#eef4f2');
    lights(scene, { sky: '#fff8e8', ground: '#7a6a5a', hemi: 1.9, sunI: 1.1, sunPos: [5, 9, 2], shadowSize: 10 });
    const fl = mesh(new THREE.PlaneGeometry(4.8, 16), noOutline(toon('#5a5f66')), { cast: false }); fl.rotation.x = -Math.PI / 2; scene.add(fl);
    for (const x of [-2.45, 2.45]) { scene.add(box(0.1, 0.95, 16, '#c9c3b5', [x, 0.47, 0])); scene.add(box(0.1, 0.5, 16, '#c9c3b5', [x, 2.75, 0]));
      for (let z = -7; z <= 7; z += 2.2) scene.add(box(0.12, 1.5, 0.12, '#8a8a8a', [x, 1.7, z])); }
    scene.add(box(5, 0.1, 16, '#e8e4dc', [0, 3.0, 0], { cast: false }));
    for (let r = 0; r < 6; r++) for (const sx of [-1.9, -1.0, 1.0, 1.9]) { const z = -5 + r * 1.6; scene.add(box(0.8, 0.12, 0.6, '#2e6fb2', [sx, 0.44, z])); scene.add(box(0.8, 1.0, 0.14, '#2e6fb2', [sx, 0.95, z + 0.4])); }
    scene.add(box(4.6, 0.12, 0.6, '#2e6fb2', [0, 0.44, 4.6])); scene.add(box(4.6, 1.0, 0.14, '#2e6fb2', [0, 0.95, 5.0])); scene.add(box(5, 3, 0.1, '#c9c3b5', [0, 1.5, 5.4]));
    const gerak = new THREE.Group(); gerak.name = 'gerak'; scene.add(gerak);
    for (let k = -1; k <= 1; k++) for (let i = 0; i < 10; i++) for (const sd of [-1, 1]) { const t = tree(3); t.position.set(sd * (5 + (i % 3) * 1.5), -0.8, k * 40 - 20 + i * 4 + (sd > 0 ? 2 : 0)); gerak.add(t); }
    return {};
  },
  pantai(scene, o = {}) {
    scene.userData.clear = 0x222222; sky(scene, '#5fb3f0', '#e6f6ff');
    lights(scene, { sky: '#ffffff', ground: '#e8d9b0', hemi: 1.8, sunI: 1.8, sunPos: [4, 10, 6], shadowSize: 18 });
    const pasir = mesh(new THREE.PlaneGeometry(80, 40), noOutline(toon('#f2e2b6')), { cast: false }); pasir.rotation.x = -Math.PI / 2; pasir.position.z = 6; scene.add(pasir);
    const laut = mesh(new THREE.PlaneGeometry(120, 60), noOutline(toon('#2f9bd6')), { cast: false }); laut.rotation.x = -Math.PI / 2; laut.position.set(0, 0.02, -34); scene.add(laut);
    const ombak = new THREE.Group(); ombak.name = 'ombak'; scene.add(ombak); for (let i = 0; i < 4; i++) ombak.add(box(80, 0.04, 0.4, noOutline(flat('#e8f7ff')), [0, 0.05, -4.5 - i * 1.6], { cast: false }));
    for (const [x, z] of [[-9, 2], [-11, 6], [9, 3], [12, 7]]) { const t = new THREE.Group(); t.add(box(0.3, 5, 0.3, '#8a6a45', [0, 2.5, 0], { rot: [0, 0, 0.12] })); for (let j = 0; j < 6; j++) t.add(box(2.2, 0.08, 0.5, '#4f9a4f', [Math.cos(j) * 0.9 + 0.3, 5, Math.sin(j) * 0.9], { rot: [0, j, -0.35] })); t.position.set(x, 0, z); scene.add(t); }
    if (o.bus) { const b = bus(); b.position.set(-4, 0, 9); scene.add(b); }
    if (o.spandukTim) { const sp = textPlane(3.6, 0.9, (c, w, h) => { c.fillStyle = '#8e44ad'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe066'; c.font = `bold ${h * 0.42}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TEAM ES TEH BOBA SULTAN', w / 2, h / 2 + 3); }); sp.position.set(0, 1.5, -1.45); scene.add(sp); }
    return {};
  },
  danau(scene, o = {}) { // SEBELAH | KAMU: tepi danau siang, tikar piknik bergaris, tas, jajanan; parkiran + gerobak jajanan di kanan
    scene.userData.clear = 0x222222; sky(scene, '#79bdf0', '#e9f6ff');
    lights(scene, { sky: '#ffffff', ground: '#7a9a5a', hemi: 1.7, sun: '#fff2d8', sunI: 1.7, sunPos: [5, 10, 7], shadowSize: 12 });
    const rumput = mesh(new THREE.PlaneGeometry(80, 60), noOutline(toon('#8cc063')), { cast: false }); rumput.rotation.x = -Math.PI / 2; rumput.position.z = 10; scene.add(rumput);
    const pasir = mesh(new THREE.PlaneGeometry(80, 1.6), noOutline(toon('#dcc89a')), { cast: false }); pasir.rotation.x = -Math.PI / 2; pasir.position.set(0, 0.008, -2.9); scene.add(pasir);
    const air = mesh(new THREE.PlaneGeometry(90, 40), noOutline(toon('#4aa6d8')), { cast: false }); air.rotation.x = -Math.PI / 2; air.position.set(0, 0.015, -23.6); scene.add(air);
    const kilau = new THREE.Group(); kilau.name = 'kilauAir'; scene.add(kilau); for (let i = 0; i < 26; i++) kilau.add(box(0.9 + (i % 3) * 0.5, 0.01, 0.06, noOutline(flat('#d9f1ff')), [-14 + (i * 7.3) % 28, 0.03, -4.4 - (i * 2.7) % 12], { cast: false }));
    for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(9 + i * 2, 20, 10), noOutline(toon(['#6fa86a', '#5e9a62', '#7bb06e'][i % 3])), { cast: false }); b.scale.y = 0.35; b.position.set(-30 + i * 15, 0, -46 - (i % 2) * 5); scene.add(b); }
    for (let i = 0; i < 12; i++) { const t = tree(3 + (i % 3) * 0.7); t.position.set(-24 + i * 4.3, 0, -40 + (i % 2) * 1.5); t.scale.setScalar(1.4); scene.add(t); }
    for (const [x, z, h] of [[-5.5, -1.2, 3.6], [-7.5, 2.5, 4], [5.2, -1.8, 3.4], [-4.2, 5.5, 3.2], [9.5, -2, 3.8]]) { const t = tree(h); t.position.set(x, 0, z); scene.add(t); }
    // tikar bergaris (ujung depan-kiri bisa terangkat angin: 'ujungTikar')
    const motif = canvasTex(256, 192, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#d8433a', '#f4efe2', '#2f6fb3', '#f4efe2'][i % 4]; c.fillRect(i * 32, 0, 32, 192); } c.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < 192; y += 8) c.fillRect(0, y, 256, 2); });
    const tk = mesh(new THREE.PlaneGeometry(4.2, 2.4), noOutline(toon('#ffffff', { map: motif })), { cast: false }); tk.rotation.x = -Math.PI / 2; tk.position.set(0, 0.012, 0.3); tk.name = 'tikar'; scene.add(tk);
    const uj = new THREE.Group(); uj.name = 'ujungTikar'; uj.position.set(-1.8, 0.014, 1.1); const ujm = mesh(new THREE.PlaneGeometry(0.6, 0.4), noOutline(toon('#ffffff', { map: motif })), { cast: false }); ujm.material = ujm.material.clone(); ujm.material.side = THREE.DoubleSide; ujm.rotation.x = -Math.PI / 2; ujm.position.set(0, 0, 0.2); uj.add(ujm); scene.add(uj);
    tk.scale.set(1, 1, 1);
    // tas ransel Aldo (dipindah ke sudut tikar), tas jinjing Zahra, buku tugas, jajanan, botol
    const tas = new THREE.Group(); tas.name = 'tasAldo'; tas.add(box(0.56, 0.62, 0.32, '#c0392b', [0, 0.31, 0], { round: 0.09 })); tas.add(box(0.42, 0.24, 0.08, '#e74c3c', [0, 0.2, 0.18], { round: 0.04 })); tas.add(box(0.3, 0.06, 0.06, '#7a1f16', [0, 0.66, 0])); tas.position.set(-1.85, 0, 1.3); tas.rotation.y = 0.3; scene.add(tas);
    const bk = new THREE.Group(); bk.name = 'bukuTugas'; bk.add(box(0.3, 0.03, 0.22, '#e8c15a', [0, 0.015, 0])); bk.add(box(0.28, 0.005, 0.2, '#fffaf0', [0, 0.033, 0])); bk.position.set(0.1, 0.012, 1.2); bk.rotation.y = -0.2; scene.add(bk);
    for (const [x, z, c] of [[1.25, 1.1, '#e74c3c'], [1.5, 1.25, '#f1c40f']]) { const k = box(0.2, 0.06, 0.28, c, [x, 0.04, z], { round: 0.03 }); k.rotation.y = x; scene.add(k); }
    const bt = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 12), toon('#8fd3f4')); bt.position.set(1.75, 0.13, 0.75); scene.add(bt);
    // parkiran + gerobak jajanan
    for (let i = 0; i < 4; i++) { const m = motor(['#c0392b', '#2980b9', '#2c3e50', '#27ae60'][i]); m.position.set(7.2 + i * 0.05, 0, -1.2 + i * 1.1); m.rotation.y = Math.PI / 2 + 0.2; scene.add(m); }
    const pk = textPlane(1.6, 0.5, (c, w, h) => { c.fillStyle = '#1f5fa8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * 0.55}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P  PARKIR', w / 2, h / 2 + 2); }); pk.position.set(6.4, 2.1, -2.2); pk.rotation.y = -0.5; scene.add(pk); scene.add(box(0.07, 2.0, 0.07, '#555', [6.4, 1.0, -2.25]));
    const gr = new THREE.Group(); gr.name = 'gerobak'; gr.add(box(1.5, 0.8, 0.7, '#d35400', [0, 0.75, 0], { round: 0.03 })); gr.add(box(1.5, 0.5, 0.7, '#fdf2e0', [0, 1.4, 0])); gr.add(box(1.8, 0.08, 1.0, '#c0392b', [0, 2.1, 0]));
    for (const x of [-0.7, 0.7]) gr.add(box(0.05, 0.6, 0.05, '#7a5236', [x, 1.8, 0.3]));
    for (const x of [-0.5, 0.5]) { const r = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), toon('#333')); r.rotation.x = Math.PI / 2; r.position.set(x, 0.22, 0.38); gr.add(r); }
    const pg = textPlane(1.5, 0.36, (c, w, h) => { c.fillStyle = '#c0392b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe066'; c.font = `900 ${h * 0.6}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CILOK • CIRENG • ES', w / 2, h / 2 + 2); }); pg.position.set(0, 2.3, 0.36); gr.add(pg);
    gr.position.set(5.6, 0, 1.6); gr.rotation.y = -1.2; scene.add(gr);
    const pp = textPlane(1.5, 0.45, (c, w, h) => { c.fillStyle = '#6b4a2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff5d6'; c.font = `900 ${h * 0.5}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TELAGA BIRU', w / 2, h / 2 + 2); }); pp.position.set(-3.6, 1.5, -2.0); pp.rotation.y = 0.3; scene.add(pp); scene.add(box(0.08, 1.3, 0.08, '#6b4a2e', [-3.6, 0.65, -2.05]));
    return {};
  },
  kemah(scene, o = {}) { // senja dekat air terjun
    scene.userData.clear = 0x222222; sky(scene, '#f2905a', '#ffe0b0');
    lights(scene, { sky: '#ffc98a', ground: '#6a4a3a', hemi: 1.5, sun: '#ff9f55', sunI: 2.0, sunPos: [-10, 4, 4], shadowSize: 16 });
    const g = mesh(new THREE.PlaneGeometry(80, 80), noOutline(toon('#6f9a55')), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    scene.add(box(30, 14, 4, '#7d7468', [0, 7, -16])); const afT = canvasTex(128, 512, (x, w, h) => { x.fillStyle = '#cfeeff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#a9dcf5'; x.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, 30 + Math.random() * 80); } }); afT.wrapS = afT.wrapT = THREE.RepeatWrapping; afT.repeat.set(1, 2);
    const af = mesh(new THREE.PlaneGeometry(3, 13), noOutline(flat('#ffffff', { map: afT }))); af.position.set(2, 6.5, -13.9); af.name = 'airTerjun'; scene.add(af);
    const kol = mesh(new THREE.CircleGeometry(4, 24), noOutline(flat('#7cc4e8'))); kol.rotation.x = -Math.PI / 2; kol.position.set(2, 0.03, -11.5); scene.add(kol);
    for (const [x, z, c] of [[-6, -5, '#e67e22'], [-3.5, -6, '#2980b9'], [5.5, -5, '#27ae60']]) { const tn = mesh(new THREE.ConeGeometry(1.4, 1.8, 4), toon(c)); tn.position.set(x, 0.9, z); tn.rotation.y = Math.PI / 4; scene.add(tn); }
    const gr = new THREE.Group(); gr.add(box(1.2, 0.08, 0.6, '#333', [0, 0.9, 0])); for (const x of [-0.5, 0.5]) gr.add(box(0.06, 0.9, 0.06, '#333', [x, 0.45, 0]));
    for (let i = 0; i < 5; i++) gr.add(box(0.12, 0.08, 0.45, i % 2 ? '#f2c230' : '#c0392b', [-0.4 + i * 0.2, 0.98, 0])); gr.position.set(3.2, 0, 0.2); gr.name = 'grill'; scene.add(gr);
    for (let i = 0; i < 8; i++) { const x = -12 + i * 3.4; if (x > -3 && x < 7) continue; const t = tree(3.5); t.position.set(x, 0, -9 - (i % 2) * 2); scene.add(t); }
    return {};
  },
  apiUnggun(scene, o = {}) {
    scene.userData.clear = 0x05070f; sky(scene, '#070b1f', '#1b2244');
    lights(scene, { sky: '#3a4a7a', ground: '#1a1410', hemi: 0.8, sun: '#8090c0', sunI: 0.4, sunPos: [-4, 8, 4], shadowSize: 14 });
    const g = mesh(new THREE.PlaneGeometry(80, 80), noOutline(toon('#3a4a30')), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    const api = new THREE.PointLight('#ff9a40', 14, 14, 1.4); api.position.set(0, 1.2, 0); api.name = 'cahayaApi'; scene.add(api);
    for (let i = 0; i < 6; i++) scene.add(box(1.4, 0.18, 0.18, '#5a3a22', [0, 0.12, 0], { rot: [0, i * 0.52, 0] }));
    const nyala = new THREE.Group(); nyala.name = 'nyala'; scene.add(nyala);
    for (let i = 0; i < 5; i++) { const f = mesh(new THREE.ConeGeometry(0.35 - i * 0.05, 1.2 - i * 0.12, 8), noOutline(flat(['#ff5a1f', '#ff8c1f', '#ffb347', '#ffd36b', '#fff0a0'][i]))); f.position.set(Math.sin(i) * 0.15, 0.6, Math.cos(i) * 0.15); nyala.add(f); }
    for (let i = 0; i < 160; i++) { const st = mesh(new THREE.SphereGeometry(0.06, 4, 3), noOutline(flat('#ffffff'))); const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 10; st.position.set(Math.cos(a) * r, 8 + Math.random() * 25, -Math.abs(Math.sin(a)) * r - 10); scene.add(st); }
    const pc = []; for (let i = 0; i < 24; i++) { const sp = mesh(new THREE.SphereGeometry(0.04, 4, 3), noOutline(flat('#ffcf6b'))); scene.add(sp); pc.push(sp); } scene.userData.percik = pc;
    for (let i = 0; i < 6; i++) { const t = tree(4); t.position.set(Math.cos(i) * 14, 0, Math.sin(i) * 9 - 6); scene.add(t); }
    return {};
  },
  gerbangBus(scene, o = {}) { SETS.gerbang(scene, o); const b = bus(); b.name = 'busJalan'; b.position.set(-1, 0, 5.2); scene.add(b); return {}; },
  studio(scene, o = {}) { // ruang studio musik sekolah: band menghadap +z, pintu di dinding kanan
    scene.userData.clear = 0x222222;
    room(scene, { w: 10, d: 10, h: 4.2, wall: '#3d4450', floorMat: toon('#8a6a4a', { map: wood('#8a6a4a') }), trim: '#262b33' });
    lights(scene, { sky: '#fff3e0', ground: '#6a5a4a', hemi: 1.7, sunI: 1.1, sunPos: [3, 8, 6] });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) scene.add(box(1.2, 0.8, 0.08, (i + j) % 2 ? '#2b2f36' : '#555c66', [-3.75 + i * 1.5, 1.6 + j * 0.9, -4.94], { cast: false }));
    const pt = door('#5a4a3a'); pt.position.set(4.95, 0, 2.5); pt.rotation.y = -Math.PI / 2; scene.add(pt);
    const dk = drumKit(); dk.position.set(0, 0, -3.3); scene.add(dk);
    const kb = keyboardAlat(); kb.position.set(2.7, 0, -2.2); kb.rotation.y = -0.25; scene.add(kb);
    const ms = micStand(); ms.position.set(0, 0, 0.25); ms.name = 'micStand'; scene.add(ms);
    for (const [x, z] of [[-3.6, -3.6], [3.8, -3.8]]) { const a = ampli(); a.position.set(x, 0, z); a.rotation.y = x < 0 ? 0.4 : -0.4; scene.add(a); }
    const a2 = ampli(0.55, 0.55); a2.position.set(-3.0, 0, 2.7); a2.rotation.y = 0.6; scene.add(a2);
    for (let i = 0; i < 3; i++) { const k = mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 16), toon('#111')); k.rotation.x = Math.PI / 2; k.position.set(-3.9 + i * 0.36, 0.04, 2.0); scene.add(k); }
    const pst = textPlane(1.6, 0.9, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c230'; c.font = `bold ${h * 0.22}px Oswald`; c.textAlign = 'center'; c.fillText('PENTAS SENI', w / 2, h * 0.38); c.fillStyle = '#fff'; c.font = `bold ${h * 0.15}px Oswald`; c.fillText('SMAN 1 NYUATAN', w / 2, h * 0.65); });
    pst.position.set(-4.95, 2.2, -1); pst.rotation.y = Math.PI / 2; scene.add(pst);
    return {};
  },
  panggung(scene, o = {}) { // lapangan sekolah malam + panggung (atas panggung y=1.0, z -9..-2.6), penonton di +z menghadap -z
    const sore = !!o.sore; scene.userData.clear = sore ? 0x222222 : 0x05060c; sky(scene, sore ? '#f3a96b' : '#05060f', sore ? '#ffe0b0' : '#141a33');
    const sorot = !!o.sorot;
    if (sore) lights(scene, { sky: '#ffd2a1', ground: '#7a5a4a', hemi: 1.5, sun: '#ffb070', sunI: 1.7, sunPos: [-8, 5, 8], shadowSize: 16 });
    else lights(scene, { sky: '#4a5a8a', ground: '#1a1410', hemi: sorot ? 0.85 : 0.9, sun: '#9aa8d0', sunI: sorot ? 0.3 : 0.45, sunPos: [-4, 9, 8], shadowSize: 14 });
    const g = mesh(new THREE.PlaneGeometry(80, 80), noOutline(toon('#3c5a32')), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    scene.add(box(14, 1.0, 6.4, '#2a2a2a', [0, 0.5, -5.8])); scene.add(box(14, 0.06, 6.4, noOutline(toon('#3b3b3b')), [0, 1.03, -5.8], { cast: false }));
    const bd = textPlane(12, 3.2, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b1f3a'); gr.addColorStop(1, '#3a1d4a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#f2c230'; c.font = `bold ${h * 0.2}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PENTAS SENI AKHIR SEMESTER', w / 2, h * 0.38); c.fillStyle = '#fff'; c.font = `bold ${h * 0.13}px Oswald`; c.fillText('SMAN 1 NYUATAN', w / 2, h * 0.62); }, 1024);
    bd.position.set(0, 3.6, -8.95); scene.add(bd);
    for (const x of [-6.8, 6.8]) scene.add(box(0.25, 7, 0.25, '#888', [x, 3.5, -8.6])); scene.add(box(14, 0.25, 0.25, '#888', [0, 6.9, -8.6])); scene.add(box(14, 0.25, 0.25, '#888', [0, 6.9, -3.0]));
    for (const x of [-6.8, 6.8]) scene.add(box(0.25, 7, 0.25, '#888', [x, 3.5, -3.0]));
    const dk = drumKit(); dk.position.set(0, 1.0, -7.4); scene.add(dk);
    const kb = keyboardAlat(); kb.position.set(3.4, 1.0, -5.6); kb.rotation.y = -0.3; scene.add(kb);
    const ms = micStand(); ms.position.set(0, 1.0, -3.65); ms.name = 'micStand'; scene.add(ms);
    for (const x of [-5.6, 5.6]) { const a = ampli(1.2, 1.4); a.position.set(x, 1.0, -3.6); a.rotation.y = x < 0 ? 0.3 : -0.3; scene.add(a); const a2 = ampli(1.2, 1.4); a2.position.set(x, 0, -2.2); scene.add(a2); }
    const warna = ['#ff3b6b', '#3bb3ff', '#ffd23b', '#7a3bff', '#3bff9a', '#ff8a3b'];
    const balok = [];
    if (!sorot && !sore) for (let i = 0; i < 6; i++) { const col = warna[i]; const cone = mesh(new THREE.ConeGeometry(1.2, 7, 18, 1, true), noOutline(flat(col, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })), { cast: false });
      cone.geometry.translate(0, -3.5, 0); const piv = new THREE.Group(); piv.position.set(-5.5 + i * 2.2, 6.8, -3.2); piv.add(cone); piv.userData.ph = i; scene.add(piv); balok.push(piv);
      const pl = new THREE.PointLight(col, 6, 12, 1.5); pl.position.set(-5.5 + i * 2.2, 4, -3.5); scene.add(pl); }
    if (sorot) { const cone = mesh(new THREE.ConeGeometry(1.3, 6.6, 20, 1, true), noOutline(flat('#fff6d8', { transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })), { cast: false });
      cone.position.set(0, 4.3, -4.0); scene.add(cone); const sp = new THREE.SpotLight('#fff3d6', 14, 14, 0.32, 0.5, 1.2); sp.position.set(0, 7.5, -4.0); sp.target.position.set(0, 1, -4.0); scene.add(sp); scene.add(sp.target);
      const biru = new THREE.PointLight('#5a6aff', 4, 12, 1.5); biru.position.set(0, 4.5, -6.5); scene.add(biru);
      const isi = new THREE.PointLight('#ffd2a8', 9, 9, 1.3); isi.position.set(0, 4.0, -0.6); scene.add(isi);
      const sayap = new THREE.PointLight('#ffcf9a', 4, 7, 1.4); sayap.position.set(-5.2, 3.6, -2.6); scene.add(sayap);
      const disk = mesh(new THREE.CircleGeometry(1.2, 24), noOutline(flat('#fff2c8', { transparent: true, opacity: 0.22 }))); disk.rotation.x = -Math.PI / 2; disk.position.set(0, 1.07, -4.0); scene.add(disk); }
    else if (!sore) { const wash = new THREE.PointLight('#ffd9f0', 10, 16, 1.2); wash.position.set(0, 5, -1); scene.add(wash); }
    const K = o.penonton === false ? { lampu: [], badan: [] } : kerumunan(scene, { senter: o.senter || 0, z0: o.z0 ?? 3.0 });
    for (const [x, z] of [[-14, -6], [14, -5], [-16, 4], [16, 6]]) { const t = tree(4.5); t.position.set(x, 0, z); scene.add(t); }
    for (const x of [-12, 12]) { scene.add(box(0.15, 6, 0.15, '#666', [x, 3, 0])); const lp = mesh(new THREE.SphereGeometry(0.25, 8, 6), noOutline(flat('#fff1c0'))); lp.position.set(x, 6.1, 0); scene.add(lp); }
    scene.userData.anim = (t) => {
      balok.forEach(b => { b.rotation.z = Math.sin(t * 0.9 + b.userData.ph) * 0.45; b.rotation.x = Math.cos(t * 0.7 + b.userData.ph * 1.3) * 0.25; });
      K.lampu.forEach(L => { L.position.x += Math.sin(t * 1.4 + L.userData.ph) * 0.004; L.rotation.z = Math.sin(t * 1.4 + L.userData.ph) * 0.35; });
      K.badan.forEach((b, i) => { if (!sorot && !sore) b.position.y = Math.max(0, Math.sin(t * 7 + i)) * 0.08; });
    };
    return {};
  },
  belakangPanggung(scene, o = {}) { // backstage: tirai hitam di -z (panggung di baliknya), jalan menuju gerbang belakang di +z
    scene.userData.clear = 0x05060c; sky(scene, '#05060f', '#141a33');
    lights(scene, { sky: '#8090b8', ground: '#2a2420', hemi: 1.25, sun: '#c0c8e0', sunI: 0.45, sunPos: [-4, 9, 8], shadowSize: 12 });
    const lpJ = new THREE.PointLight('#ffe0a8', 5, 10, 1.4); lpJ.position.set(0.8, 3.2, 5.2); scene.add(lpJ);
    const g = mesh(new THREE.PlaneGeometry(60, 60), noOutline(toon('#3a4a32')), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    for (let i = 0; i < 14; i++) scene.add(box(0.7, 5.5, 0.12, i % 2 ? '#111' : '#1a1a1a', [-4.6 + i * 0.7, 2.75, -3 + (i % 2) * 0.06], { cast: false }));
    const cel = mesh(new THREE.PlaneGeometry(0.5, 5.4), noOutline(flat('#ff6ad5', { transparent: true, opacity: 0.6 }))); cel.position.set(1.65, 2.7, -2.9); scene.add(cel); cel.name = 'celah';
    const pl = new THREE.PointLight('#ff7ad9', 3.5, 8, 1.5); pl.position.set(1.6, 2.5, -2.3); scene.add(pl); const pl2 = new THREE.PointLight('#6ab8ff', 2.5, 8, 1.5); pl2.position.set(-2.5, 3, -2.3); scene.add(pl2);
    for (const [x, z] of [[-3.5, -1.8], [3.6, -1.5]]) { const a = ampli(0.9, 0.9); a.position.set(x, 0, z); a.rotation.y = Math.PI * 0.1; scene.add(a); }
    scene.add(box(1.2, 0.7, 0.8, '#2c2c2c', [-3.4, 0.35, 0.6], { round: 0.04 }));
    const gb = new THREE.Group(); for (let i = 0; i < 10; i++) gb.add(box(0.06, 2.2, 0.06, '#2c3e50', [-1.2 + i * 0.26, 1.1, 0])); gb.add(box(2.7, 0.08, 0.08, '#2c3e50', [0, 2.2, 0])); gb.position.set(0.5, 0, 13); scene.add(gb);
    for (const x of [-2.1, 3.1]) scene.add(box(0.5, 2.6, 0.5, '#bdb5a3', [x, 1.3, 13]));
    const lp = new THREE.PointLight('#ffd890', 4, 8, 1.5); lp.position.set(0.5, 3, 12.5); scene.add(lp); scene.add(box(0.1, 3.2, 0.1, '#555', [2.6, 1.6, 12.4]));
    const tx = textPlane(2.2, 0.4, (c, w, h) => { c.fillStyle = '#2c3e50'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `bold ${h * 0.6}px Oswald`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GERBANG BELAKANG', w / 2, h / 2 + 2); }); tx.position.set(0.5, 2.6, 12.95); scene.add(tx);
    scene.userData.anim = (t) => { cel.material.color.setHSL((t * 0.15) % 1, 0.8, 0.6); pl.color.setHSL((t * 0.15) % 1, 0.5, 0.7); };
    return {};
  },
  teras(scene, o = {}) { // teras rumah malam: dinding rumah di z=-1 (pintu 'pintu'), bangku teras, lampu; o.siang = rumah Gelly sore hari
    scene.userData.clear = o.siang ? 0x222222 : 0x05060c; if (o.siang) sky(scene, '#f0b37a', '#ffe8c8'); else sky(scene, '#070b1f', '#1b2244');
    lights(scene, o.siang ? { sky: '#ffe2bd', ground: '#7a6a5a', hemi: 1.5, sun: '#ffc98a', sunI: 1.6, sunPos: [-6, 6, 8], shadowSize: 12 } : { sky: '#6a78a8', ground: '#2a2420', hemi: 1.0, sun: '#9aa8d0', sunI: 0.35, sunPos: [-4, 9, 8], shadowSize: 10 });
    const g = mesh(new THREE.PlaneGeometry(40, 40), noOutline(toon('#4a5a3a')), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    scene.add(box(10, 0.15, 3.2, '#9a8f80', [0, 0.075, 0.5], { cast: false }));
    scene.add(box(10, 3.6, 0.3, '#d9cdb4', [0, 1.8, -1.15])); scene.add(box(10.6, 0.25, 3.8, '#7a3b2e', [0, 3.7, 0.3]));
    for (const x of [-4.6, 4.6]) scene.add(box(0.2, 3.6, 0.2, '#f0ebe0', [x, 1.8, 2.0]));
    const pt = door('#6b4430'); pt.position.set(-0.3, 0, -0.98); scene.add(pt);
    const jd = windowPane(1.6, 1.2, '#ffd98a'); jd.position.set(-2.8, 1.9, -0.98); scene.add(jd);
    const bang = new THREE.Group(); bang.add(box(2.0, 0.1, 0.55, '#8a5a3a', [0, 0.48, 0])); bang.add(box(2.0, 0.5, 0.08, '#8a5a3a', [0, 0.78, -0.26]));
    for (const x of [-0.9, 0.9]) bang.add(box(0.08, 0.48, 0.5, '#5a3a22', [x, 0.24, 0])); bang.position.set(1.45, 0, 0.15); scene.add(bang);
    if (o.siang) { const pl = textPlane(1.5, 0.42, (x, w, h) => { x.fillStyle = '#c0392b'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `bold ${h * 0.55}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BENGKEL', w / 2, h / 2 + 2); }); pl.position.set(2.9, 2.6, -0.98); scene.add(pl); }
    const lp = new THREE.PointLight('#ffd890', o.siang ? 0 : 7, 9, 1.4); lp.position.set(0.5, 3.2, 0.6); scene.add(lp); const bl = mesh(new THREE.SphereGeometry(0.12, 10, 8), noOutline(flat('#fff3c0'))); bl.position.set(0.5, 3.45, -0.85); scene.add(bl);
    for (const x of [-4.2, 3.8]) { const pp = plant(); pp.position.set(x, 0.15, 1.6); scene.add(pp); }
    for (let i = 0; i < 12; i++) scene.add(box(0.08, 1.0, 0.08, '#e8e2d4', [-5.5 + i, 0.5, 4.5])); scene.add(box(12, 0.08, 0.08, '#e8e2d4', [0, 0.9, 4.5]));
    for (const [x, z] of [[-7, 7], [6, 8]]) { const t = tree(4); t.position.set(x, 0, z); scene.add(t); }
    return {};
  },
  panggungSekolah(scene, o = {}) { // aula sekolah siang: panggung dengan 4 baris bertingkat (risers), latar "SELAMAT LIBURAN", dekorasi Natal & tahun baru
    scene.userData.clear = 0x2a2420;
    const lantai = mesh(new THREE.PlaneGeometry(16, 7), toon('#fff', { map: wood('#b98a5a') }), { cast: false }); lantai.rotation.x = -Math.PI / 2; lantai.position.set(0, 0, 0.2); scene.add(lantai);
    scene.add(box(16, 1.0, 0.25, '#5a3a24', [0, -0.5, 3.7])); // tepi depan panggung
    const aula = mesh(new THREE.PlaneGeometry(40, 30), noOutline(toon('#6d6258')), { cast: false }); aula.rotation.x = -Math.PI / 2; aula.position.set(0, -1, 18); scene.add(aula);
    for (let k = 1; k <= 3; k++) { const h = 0.62 * k, zf = 1.3 - 0.8 * k + 0.4; scene.add(box(8.8, h, zf + 2.4, k % 2 ? '#8e3b46' : '#7a2e3a', [0, h / 2, (zf - 2.4) / 2])); scene.add(box(8.84, 0.04, 0.06, '#e8c76a', [0, h + 0.01, zf])); }
    scene.add(box(16, 7, 0.2, '#efe2c4', [0, 3.5, -2.5])); // dinding belakang
    const ban = textPlane(7.2, 1.25, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b3202a'); g.addColorStop(1, '#8c1621'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#f2c94c'; x.lineWidth = h * 0.05; x.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); x.fillStyle = '#ffe7a0'; x.font = `bold ${h * 0.5}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SELAMAT LIBURAN', w / 2, h * 0.43);
      x.fillStyle = '#fff'; x.font = `800 ${h * 0.17}px Nunito`; x.fillText('SMAN 1 NYUATAN  •  SELAMAT NATAL & TAHUN BARU 2027', w / 2, h * 0.8); }, 1400);
    ban.position.set(0, 5.3, -2.38); scene.add(ban);
    for (let i = 0; i < 26; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 3), noOutline(flat(['#e74c3c', '#f1c40f', '#2ecc71', '#3498db'][i % 4]))); tr.rotation.z = Math.PI; tr.position.set(-6.5 + i * 0.52, 6.45 - Math.sin(i / 25 * Math.PI) * 0.35, -2.35); scene.add(tr); } // bendera segitiga
    for (const sx of [-1, 1]) { const tirai = box(1.6, 7, 0.3, '#9c1f2b', [sx * 6.0, 3.5, -1.6], { round: 0.05 }); scene.add(tirai); scene.add(box(1.7, 0.6, 0.4, '#7c1622', [sx * 6.0, 6.7, -1.6])); }
    scene.add(box(16, 0.7, 0.4, '#7c1622', [0, 6.9, -1.6])); // valans atas
    // pohon Natal kecil (kiri) & angka 2027 (kanan)
    const pn = new THREE.Group(); [[0.75, 0.9, 0.0], [0.58, 0.75, 0.55], [0.4, 0.6, 1.0]].forEach(([r, h, y]) => { const c = mesh(new THREE.ConeGeometry(r, h, 10), toon('#2e7d4f')); c.position.y = 0.45 + y; pn.add(c); });
    const bt = mesh(new THREE.OctahedronGeometry(0.16), toon('#f2c94c')); bt.position.y = 1.85; pn.add(bt); for (let i = 0; i < 9; i++) { const bl = mesh(new THREE.SphereGeometry(0.06, 8, 6), toon(['#e74c3c', '#f1c40f', '#3498db'][i % 3])); const a = i * 2.1, y = 0.5 + (i % 3) * 0.4; bl.position.set(Math.cos(a) * (0.6 - (i % 3) * 0.17), y, Math.sin(a) * (0.6 - (i % 3) * 0.17)); pn.add(bl); }
    pn.add(box(0.25, 0.3, 0.25, '#7a4a2a', [0, 0.15, 0])); pn.position.set(-5.0, 0, 0.9); scene.add(pn);
    const angka = textPlane(1.8, 0.8, (x, w, h) => { x.font = `bold ${h * 0.85}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = h * 0.08; x.strokeStyle = '#7a5a10'; x.strokeText('2027', w / 2, h / 2); x.fillStyle = '#f2c94c'; x.fillText('2027', w / 2, h / 2); });
    angka.position.set(5.0, 2.4, -1.3); scene.add(angka);
    for (let i = 0; i < 5; i++) { const bal = mesh(new THREE.SphereGeometry(0.2, 12, 10), toon(['#e74c3c', '#f1c40f', '#3498db', '#9b59b6', '#2ecc71'][i])); bal.scale.y = 1.2; bal.position.set(4.5 + (i % 3) * 0.45, 3.3 + Math.floor(i / 3) * 0.45 + (i % 2) * 0.1, -2.2); scene.add(bal); }
    lights(scene, { sky: '#fff4e2', ground: '#7a6a5a', hemi: 1.5, sunI: 1.5, sunPos: [3, 9, 8], shadowSize: 9 });
    for (const sx of [-3, 0, 3]) { const sp = new THREE.SpotLight('#fff0d0', 1.2, 18, 0.5, 0.6); sp.position.set(sx, 7, 5); sp.target.position.set(sx * 0.6, 1, -0.5); scene.add(sp); scene.add(sp.target); }
    return {};
  },
  aulaLuar(scene, o = {}) { // halaman depan aula, siang: murid menunggu di luar, pintu ganda aula (pintuAulaL/R), papan AULA, spanduk pembagian rapor, pengeras suara
    scene.userData.clear = 0x222222;
    sky(scene, '#86bde6', '#e8f3f8');
    const g = mesh(new THREE.PlaneGeometry(50, 50), noOutline(toon('#fff', { map: tiles('#cfc6b4', '#b3a993', 14) })), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    lights(scene, { sky: '#eaf5ff', ground: '#8f8a80', hemi: 1.6, sunPos: [6, 10, 8], shadowSize: 14 });
    scene.add(box(24, 6.5, 8, '#efe3c6', [0, 3.25, -9])); // gedung aula (depan di z=-5)
    scene.add(box(25, 0.45, 2.2, '#9b3d33', [0, 6.6, -4.4])); // atap teras
    scene.add(box(24, 0.16, 1.4, '#d8cfbf', [0, 0.08, -4.3])); // lantai teras
    for (const x of [-6, 6]) scene.add(box(0.35, 6.4, 0.35, '#e5ddc9', [x, 3.2, -3.75]));
    scene.add(box(0.14, 6.4, 8, '#e0d4b6', [-12, 3.2, -9]));
    scene.add(box(2.9, 3.2, 0.14, '#5a3a24', [0, 1.6, -4.97])); // kusen pintu
    const gelap = box(2.5, 2.95, 0.02, '#2a2220', [0, 1.5, -4.89], { cast: false }); scene.add(gelap); // ruang dalam di balik pintu
    for (const sd of [-1, 1]) { // daun pintu berengsel di sisi luar, dapat dibuka (userData.buka 0..1)
      const piv = new THREE.Group(); piv.name = sd < 0 ? 'pintuAulaL' : 'pintuAulaR'; piv.position.set(sd * 1.25, 0, -4.86); scene.add(piv);
      const daun = box(1.22, 2.9, 0.08, '#7a4a2a', [-sd * 0.61, 1.47, 0]); piv.add(daun);
      piv.add(box(0.5, 0.7, 0.02, noOutline(flat('#9fc7dd')), [-sd * 0.61, 2.1, 0.05], { cast: false }));
      piv.add(box(0.05, 0.3, 0.06, '#d4b04a', [-sd * 1.1, 1.3, 0.07]));
    }
    const papan = textPlane(4.6, 0.9, (x, w, h) => { x.fillStyle = '#1f4e79'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${h * 0.5}px Oswald`; x.fillText('AULA', w / 2, h * 0.38); x.font = `800 ${h * 0.22}px Nunito`; x.fillText('SMAN 1 NYUATAN', w / 2, h * 0.8); });
    papan.position.set(0, 3.75, -4.88); scene.add(papan);
    const ban = textPlane(7.4, 1.2, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1f6f4a'); gr.addColorStop(1, '#155238'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#f2c94c'; x.lineWidth = h * 0.05; x.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); x.fillStyle = '#ffe7a0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${h * 0.46}px Oswald`; x.fillText('PEMBAGIAN RAPOR', w / 2, h * 0.42);
      x.fillStyle = '#fff'; x.font = `800 ${h * 0.17}px Nunito`; x.fillText('SEMESTER GANJIL  •  TAHUN AJARAN 2026/2027', w / 2, h * 0.8); }, 1400);
    ban.position.set(0, 5.25, -4.88); scene.add(ban);
    for (const x of [-9.5, -7.2, -4.0, 4.0, 7.2, 9.5]) { const w = windowPane(1.7, 1.5, '#9fc7dd'); w.position.set(x, 2.4, -4.92); scene.add(w); }
    const toa = new THREE.Group(); const cn = mesh(new THREE.ConeGeometry(0.32, 0.6, 14, 1, true), toon('#dfe3e6')); cn.rotation.x = -Math.PI / 2; cn.position.z = 0.3; toa.add(cn); toa.add(box(0.2, 0.2, 0.3, '#9aa0a6', [0, 0, 0])); toa.add(box(0.06, 0.06, 0.4, '#777', [0, 0, -0.25]));
    toa.name = 'toa'; toa.position.set(2.3, 4.3, -4.6); toa.rotation.set(0.25, -0.35, 0); scene.add(toa); // pengeras suara: suara pengumuman terdengar di luar
    for (const x of [-1.9, 1.9]) { const pl = plant(); pl.position.set(x, 0.16, -4.3); scene.add(pl); }
    for (const [x, z] of [[-10, 3], [10.5, 2], [-13, -1], [13, -1.5]]) { const t = tree(3.4); t.position.set(x, 0, z); scene.add(t); }
    for (const x of [-8.4, 8.4]) { scene.add(box(2.2, 0.1, 0.5, '#a0703f', [x, 0.48, 1.4])); for (const dx of [-0.9, 0.9]) scene.add(box(0.12, 0.45, 0.45, '#5a4030', [x + dx, 0.23, 1.4])); }
    scene.userData.anim = null; return {};
  },
  aulaRapor(scene, o = {}) { // dalam aula saat pembagian rapor: panggung rendah, spanduk, mimbar + mikrofon, meja rapor, kursi orang tua/wali menghadap -z
    scene.userData.clear = 0x2a2420;
    const lantai = mesh(new THREE.PlaneGeometry(18, 18), toon('#fff', { map: wood('#b98a5a') }), { cast: false }); lantai.rotation.x = -Math.PI / 2; lantai.position.set(0, 0, 1.5); scene.add(lantai);
    scene.add(box(18, 7, 0.2, '#efe2c4', [0, 3.5, -6.6])); // dinding depan
    scene.add(box(18, 7, 0.2, '#e8d9b8', [0, 3.5, 10.4])); scene.add(box(2.6, 3.0, 0.1, '#7a4a2a', [-3.5, 1.5, 10.28])); // dinding belakang + pintu masuk
    for (const sx of [-1, 1]) { scene.add(box(0.2, 7, 18, '#e8d9b8', [sx * 8.2, 3.5, 1.5])); for (const z of [-3.5, 0.5, 4.5]) { const w = windowPane(1.8, 1.8, '#bfe0ef'); w.position.set(sx * 8.08, 2.6, z); w.rotation.y = -sx * Math.PI / 2; scene.add(w); } }
    scene.add(box(0.12, 3.0, 1.7, '#7a4a2a', [8.07, 1.5, -1.2])); scene.add(box(0.14, 3.2, 1.9, '#5a3a24', [8.12, 1.6, -1.2])); // pintu samping kanan (dekat barisan depan)
    scene.add(box(10, 0.35, 1.8, '#7a2e3a', [0, 0.175, -5.6])); scene.add(box(10.04, 0.04, 0.06, '#e8c76a', [0, 0.36, -4.7])); // panggung rendah
    const ban = textPlane(7.6, 1.6, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1f6f4a'); gr.addColorStop(1, '#155238'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#f2c94c'; x.lineWidth = h * 0.04; x.strokeRect(h * 0.04, h * 0.04, w - h * 0.08, h - h * 0.08); x.fillStyle = '#ffe7a0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${h * 0.36}px Oswald`; x.fillText('PEMBAGIAN RAPOR', w / 2, h * 0.34);
      x.fillStyle = '#fff'; x.font = `800 ${h * 0.13}px Nunito`; x.fillText('SEMESTER GANJIL  •  TAHUN AJARAN 2026/2027', w / 2, h * 0.62); x.fillText('SMAN 1 NYUATAN', w / 2, h * 0.82); }, 1400);
    ban.position.set(0, 3.7, -6.48); scene.add(ban);
    for (const sx of [-1, 1]) { scene.add(box(1.4, 6.2, 0.3, '#1f5a40', [sx * 5.6, 3.1, -6.3], { round: 0.05 })); const pl = plant(); pl.position.set(sx * 4.4, 0.35, -5.6); scene.add(pl); }
    // mimbar + mikrofon leher angsa (guru berdiri di belakangnya, slot 'mimbar')
    const mb = new THREE.Group(); mb.add(box(0.95, 1.12, 0.6, '#6b4426', [0, 0.56, 0], { round: 0.03 })); mb.add(box(1.05, 0.06, 0.72, '#4f3019', [0, 1.15, -0.04], { rot: [-0.2, 0, 0] }));
    const lg = textPlane(0.5, 0.5, (x, w, h) => { x.fillStyle = '#d4b04a'; x.beginPath(); x.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); x.fill(); x.fillStyle = '#1f4e79'; x.font = `bold ${h * 0.3}px Oswald`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SMAN 1', w / 2, h * 0.42); x.font = `bold ${h * 0.16}px Oswald`; x.fillText('NYUATAN', w / 2, h * 0.66); }, 256);
    lg.position.set(0, 0.72, 0.31); mb.add(lg);
    const tiang = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 6), toon('#333')); tiang.position.set(0.15, 1.38, -0.12); tiang.rotation.x = -0.5; mb.add(tiang);
    const mk = mesh(new THREE.SphereGeometry(0.055, 10, 8), toon('#555')); mk.scale.set(1, 1, 1.6); mk.position.set(0.15, 1.56, -0.25); mb.add(mk);
    mb.position.set(-2.4, 0, -3.35); scene.add(mb);
    // meja rapor: taplak biru, tumpukan rapor merah marun
    const mj = new THREE.Group(); mj.add(box(2.4, 0.06, 0.8, '#f4f4f4', [0, 0.8, 0])); mj.add(box(2.42, 0.7, 0.04, '#2f5d8a', [0, 0.44, 0.4]));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mj.add(box(0.06, 0.8, 0.06, '#555', [sx * 1.1, 0.4, sz * 0.32]));
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4 + (i % 3); k++) mj.add(box(0.26, 0.03, 0.34, k % 2 ? '#7a1f2b' : '#6a1824', [-0.9 + i * 0.36, 0.85 + k * 0.032, (i % 2) * 0.08 - 0.04], { rot: [0, (k % 3 - 1) * 0.04, 0] }));
    mj.position.set(2.6, 0, -3.7); mj.name = 'mejaRapor'; scene.add(mj);
    // kursi orang tua/wali: 4 baris, lorong di tengah
    for (const z of [0.6, 1.9, 3.2, 4.5]) for (const x of [-4.1, -3.0, -1.9, 1.9, 3.0, 4.1]) { const ch = chair('#2f3b4a'); ch.position.set(x, 0, z); ch.rotation.y = Math.PI; scene.add(ch); }
    lights(scene, { sky: '#fff4e2', ground: '#7a6a5a', hemi: 1.5, sunI: 1.4, sunPos: [3, 9, 8], shadowSize: 10 });
    return {};
  },
  kosong(scene, o = {}) { // studio polos untuk kenangan / insert
    scene.userData.clear = 0xffffff;
    scene.background = new THREE.Color(o.bg || '#f2efe9');
    const g = mesh(new THREE.PlaneGeometry(60, 60), noOutline(toon(o.floor || '#ece8e0')), { cast: false }); g.rotation.x = -Math.PI / 2; scene.add(g);
    lights(scene, { hemi: 1.8, sunI: 1.3 });
    return {};
  },
};
