// Karakter blocky ala mainan bata: kepala silinder membulat, wajah 2D (canvas) yang bisa diganti ekspresinya.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, flat, lerp, clamp, noise1 } from './core.js';

const HEAD_R = 0.42, HEAD_H = 0.74;
// Gaya karakter: '25d' (default) = ilustrasi kartun bervolume (cel 2 nada + garis tinta tebal) di lingkungan 3D; ?gaya=blok = gaya bata lama
export const GAYA = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('gaya')) || '25d';
const G2D = GAYA === '2d';
const GC = GAYA === 'chibi'; // 3D chibi: kepala besar bulat, badan & tungkai pendek, tangan mitten, rambut satu cetakan dengan poni berjumput // tokoh 2D: warna rata tanpa bayangan + garis tinta tebal, rig & lingkungan tetap sama
const G25 = GAYA === '25d' || G2D || GC;
// chibi: bayangan lembut, wajah terang merata
const celGrad = (() => { const v = GAYA === 'chibi' ? 212 : 168, d = new Uint8Array([v, v, v, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const celCache = new Map();
function cel(color, opts = {}) {
  if (GC) { const key = 'c' + color + JSON.stringify(opts); if (!opts.map && celCache.has(key)) return celCache.get(key); const c = new THREE.Color(color);
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: opts.gloss ? 0.3 : 0.62, metalness: 0, emissive: c.clone().multiplyScalar(0.12), ...(opts.map ? { map: opts.map } : {}) }); m.userData.outlineParameters = { visible: false };
    if (!opts.map) celCache.set(key, m); return m; } // material tokoh: bayangan sederhana 2 nada, garis tepi tinta lebih tebal dari lingkungan
  if (!G25) return toon(color, opts);
  const key = color + JSON.stringify(opts); if (!opts.map && celCache.has(key)) return celCache.get(key);
  if (G2D) { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), ...opts }); m.userData.outlineParameters = { thickness: 0.0115, color: [0.1, 0.06, 0.05], alpha: 1 }; if (!opts.map) celCache.set(key, m); return m; }
  const c = new THREE.Color(color); const m = new THREE.MeshToonMaterial({ color: c, gradientMap: celGrad, emissive: c.clone().multiplyScalar(GAYA === 'chibi' ? 0.2 : 0.16), ...opts });
  m.userData.outlineParameters = { thickness: 0.0085, color: [0.13, 0.08, 0.06], alpha: 1 };
  if (!opts.map) celCache.set(key, m); return m;
}
const cap = (r, len, seg = 14) => new THREE.CapsuleGeometry(r, Math.max(0.001, len), 6, seg);
export const HIP = GC ? 0.58 : 0.75;
export const CHIBI = GC;
// ukuran tubuh chibi (satuan tokoh)
const CB = { R: 0.6, sx: 1.07, sy: 0.9, sz: 0.97, neck: 0.62, headUp: 0.5 };

function roundedCyl(r, h, rr, seg = 32) {
  const pts = [new THREE.Vector2(0, -h / 2)];
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(r - rr + Math.cos(a) * rr, -h / 2 + rr + Math.sin(a) * rr)); }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(r - rr + Math.cos(a) * rr, h / 2 - rr + Math.sin(a) * rr)); }
  pts.push(new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(pts, seg);
}
export const rbox = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const rboxH = (w, h, d, r = 0.05) => G25 ? new RoundedBoxGeometry(w, h, d, 5, Math.min(r * 2.2 + 0.02, w / 2.01, h / 2.01, d / 2.01)) : rbox(w, h, d, r); // bongkah rambut membulat rapi

function mesh(geo, mat, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = !G25; return m; } // 2,5D: tokoh tidak menerima bayangan jatuh (wajah tetap bersih seperti ilustrasi)

// ---------------- wajah
const FACE_W = 512, FACE_H = 400;
const PRESETS = {
  netral: { eyes: 'open', brows: 'netral', mouth: 'line' },
  senyum: { eyes: 'open', brows: 'netral', mouth: 'smile' },
  senang: { eyes: 'happy', brows: 'raised', mouth: 'open_smile' },
  cemas: { eyes: 'open', brows: 'worried', mouth: 'wavy' },
  kaget: { eyes: 'wide', brows: 'raised', mouth: 'o' },
  sedih: { eyes: 'half', brows: 'sad', mouth: 'frown' },
  marah: { eyes: 'open', brows: 'angry', mouth: 'frown' },
  serius: { eyes: 'half', brows: 'angry', mouth: 'line' },
  curiga: { eyes: 'half', brows: 'netral', mouth: 'smirk' },
  merem: { eyes: 'closed', brows: 'netral', mouth: 'line' },
  menghindar: { eyes: 'side', brows: 'worried', mouth: 'line' },
  bersalah: { eyes: 'down', brows: 'sad', mouth: 'wavy' },
  lega: { eyes: 'closed', brows: 'raised', mouth: 'smile' },
  paksa: { eyes: 'happy', brows: 'worried', mouth: 'smile' },
  kecewa: { eyes: 'down', brows: 'sad', mouth: 'line' },
  fokus: { eyes: 'down', brows: 'netral', mouth: 'line' },
  ngantuk: { eyes: 'half', brows: 'sad', mouth: 'o' },
  malu: { eyes: 'down', brows: 'worried', mouth: 'smile' },
  bingung: { eyes: 'side', brows: 'raised', mouth: 'wavy' },
  nangis: { eyes: 'closed', brows: 'sad', mouth: 'frown', tear: 1 },
};

function drawFace(ctx, f, opt) {
  if (opt.chibi) { ctx.clearRect(0, 0, FACE_W, FACE_H); ctx.save(); ctx.translate(FACE_W / 2, 200); ctx.scale(1, 1.36); ctx.translate(-FACE_W / 2, -200); wajahChibi(ctx, f, opt); ctx.restore(); return; }
  drawFace0(ctx, f, opt, true);
}
// wajah chibi: mata besar (putih mata, iris cokelat, pupil, dua kilau), kelopak atas tebal, alis tebal membulat, mulut kecil.
// Koordinat sudah dikoreksi agar lingkaran tetap bulat di kepala (skala y 1,36 di pemanggil).
function wajahChibi(ctx, f, opt) {
  const cx = 256, ey = 188, dx = 98, ink = '#2a1812', lx = (f.look || 0) * 12, ly = (f.lookY || 0) * 8, e = f.eyes;
  if (opt.blush !== false) { ctx.fillStyle = 'rgba(236,112,112,0.32)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 142, 246, 30, 15, 0, 0, Math.PI * 2); ctx.fill(); } }
  for (const s of [-1, 1]) {
    const x = cx + s * dx; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (e === 'closed') { ctx.strokeStyle = ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x - 30, ey + 4); ctx.quadraticCurveTo(x, ey + 22, x + 30, ey + 4); ctx.stroke(); }
    else if (e === 'happy') { ctx.strokeStyle = ink; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x - 30, ey + 14); ctx.quadraticCurveTo(x, ey - 22, x + 30, ey + 14); ctx.stroke(); }
    else {
      const wide = e === 'wide', rx = wide ? 50 : 46, ry = wide ? 57 : 52;
      let ox = lx, oy = ly; if (e === 'side') ox = 12 * (f.sideDir || 1); if (e === 'down') oy = 12;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, ey, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, ey, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
      const ir = wide ? 27 : 35, ix = x + ox * 1.2 + s * -3, iy = ey + 4 + oy;
      ctx.fillStyle = opt.eyeColor || '#5b3419'; ctx.beginPath(); ctx.ellipse(ix, iy, ir, ir * 1.08, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.ellipse(ix, iy + ir * 0.45, ir * 0.7, ir * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#140c08'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix + 10, iy - 12, wide ? 8 : 10, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(ix - 9, iy + 11, 4.5, 0, Math.PI * 2); ctx.fill();
      const lid = e === 'half' ? 0.45 : e === 'down' ? 0.3 : e === 'side' ? 0.18 : 0; // kelopak turun
      if (lid) { ctx.fillStyle = opt.skin; ctx.fillRect(x - rx - 2, ey - ry - 2, rx * 2 + 4, ry * 2 * lid + 2); }
      ctx.restore();
      ctx.strokeStyle = ink; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(x, ey, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      const ly2 = ey - ry + ry * 2 * lid; ctx.lineWidth = 9; ctx.beginPath();
      if (lid) { ctx.moveTo(x - rx * 0.92, ly2 + 2); ctx.lineTo(x + rx * 0.92, ly2 + 2); }
      else ctx.ellipse(x, ey, rx + 1, ry + 1, 0, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + s * rx * 0.86, ey - ry * 0.55 + ry * 2 * lid * 0.5); ctx.lineTo(x + s * (rx + 9), ey - ry * 0.78 + ry * 2 * lid * 0.5); ctx.stroke(); // bulu mata luar
    }
    ctx.strokeStyle = ink; ctx.lineWidth = 13; ctx.lineCap = 'round';
    const by = ey - 80 - (f.brows === 'raised' ? 14 : 0) + (f.brows === 'angry' ? 6 : 0); ctx.beginPath();
    if (f.brows === 'worried' || f.brows === 'sad') { ctx.moveTo(x - s * 26, by - 10); ctx.quadraticCurveTo(x, by - 4, x + s * 26, by + 10); }
    else if (f.brows === 'angry') { ctx.moveTo(x - s * 26, by + 12); ctx.quadraticCurveTo(x, by + 2, x + s * 26, by - 8); }
    else { ctx.moveTo(x - 27, by + 4); ctx.quadraticCurveTo(x, by - 9, x + 27, by + 4); }
    ctx.stroke();
  }
  if (opt.mustache) { ctx.fillStyle = '#3a2a20'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 20, 244, 24, 9, s * 0.25, 0, Math.PI * 2); ctx.fill(); } }
  ctx.strokeStyle = ink; ctx.fillStyle = '#3b1f1a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const my = 268; let m = f.mouth; ctx.lineWidth = 8; if (f.talk) m = f.talk; ctx.beginPath();
  switch (m) {
    case 'smile': ctx.arc(cx, my - 16, 18, 0.22 * Math.PI, 0.78 * Math.PI); ctx.stroke(); break;
    case 'open_smile': ctx.moveTo(cx - 22, my - 4); ctx.quadraticCurveTo(cx, my + 30, cx + 22, my - 4); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e8777a'; ctx.beginPath(); ctx.ellipse(cx, my + 10, 9, 5, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'o': ctx.ellipse(cx, my + 2, 10, 13, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'open': ctx.ellipse(cx, my + 2, 14, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#e8777a'; ctx.beginPath(); ctx.ellipse(cx, my + 7, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'open_s': ctx.ellipse(cx, my + 1, 10, 5, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'frown': ctx.arc(cx, my + 18, 16, 1.22 * Math.PI, 1.78 * Math.PI); ctx.stroke(); break;
    case 'wavy': ctx.moveTo(cx - 18, my); for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(cx - 18 + (i - 0.5) * 9, my + (i % 2 ? -6 : 6), cx - 18 + i * 9, my); ctx.stroke(); break;
    case 'smirk': ctx.moveTo(cx - 14, my + 2); ctx.quadraticCurveTo(cx + 6, my + 5, cx + 18, my - 8); ctx.stroke(); break;
    default: ctx.moveTo(cx - 12, my); ctx.lineTo(cx + 12, my); ctx.stroke();
  }
  if (opt.glasses) { ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 7; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * dx, ey, 56, 56, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(cx - dx + 56, ey - 6); ctx.quadraticCurveTo(cx, ey - 16, cx + dx - 56, ey - 6); ctx.stroke(); }
}
function drawFace0(ctx, f, opt, clear) {
  if (clear) ctx.clearRect(0, 0, FACE_W, FACE_H);
  const cx = FACE_W / 2, ey = 190, dx = 78;
  const lx = (f.look || 0) * 14, ly = (f.lookY || 0) * 10;
  const ink = '#2a1a12';
  // blush
  if (opt.blush !== false) {
    ctx.fillStyle = 'rgba(235,110,110,0.45)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 118, 262, 34, 20, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // mata
  for (const s of [-1, 1]) {
    const x = cx + s * dx;
    ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineWidth = 9;
    const e = f.eyes;
    if (e === 'closed') { ctx.beginPath(); ctx.arc(x, ey - 4, 22, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    else if (e === 'happy') { ctx.beginPath(); ctx.arc(x, ey + 10, 22, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
    else {
      let rx = opt.g25 ? 13 : 17, ry = opt.g25 ? 19 : 25, ox = lx, oy = ly;
      if (e === 'wide') { rx = opt.g25 ? 16 : 20; ry = opt.g25 ? 23 : 29; }
      if (e === 'side') ox = s * 0 + 9 * (f.sideDir || 1);
      if (e === 'down') oy = 9;
      ctx.beginPath(); ctx.ellipse(x + ox, ey + oy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(x + ox + (opt.g25 ? 4 : 6), ey + oy - (opt.g25 ? 7 : 9), opt.g25 ? 4.5 : 6, opt.g25 ? 5 : 7, 0, 0, Math.PI * 2); ctx.fill();
      if (e === 'wide') { ctx.beginPath(); ctx.arc(x + ox - 5, ey + oy + 8, 3, 0, Math.PI * 2); ctx.fill(); }
      // kelopak setengah
      if (e === 'half' || e === 'down' || e === 'side') {
        ctx.fillStyle = opt.skin; const lid = e === 'half' ? 16 : 12;
        ctx.fillRect(x + ox - 26, ey + oy - 34, 52, 34 - (25 - lid));
        ctx.strokeStyle = ink; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(x + ox - 21, ey + oy - 25 + lid); ctx.lineTo(x + ox + 21, ey + oy - 25 + lid); ctx.stroke();
      }
    }
    // alis
    ctx.strokeStyle = ink; ctx.lineWidth = opt.g25 ? 13 : 10;
    const by = ey - (opt.g25 ? 52 : 58) - (f.brows === 'raised' ? (opt.g25 ? 16 : 12) : 0); // alis tebal & ekspresif
    ctx.beginPath();
    if (f.brows === 'worried' || f.brows === 'sad') { ctx.moveTo(x - s * 24, by - 8); ctx.lineTo(x + s * 24, by + 10 * (f.brows === 'sad' ? 1.2 : 1)); }
    else if (f.brows === 'angry') { ctx.moveTo(x - s * 24, by + 12); ctx.lineTo(x + s * 24, by - 6); }
    else { ctx.moveTo(x - 24, by + 2); ctx.quadraticCurveTo(x, by - 8, x + 24, by + 2); }
    ctx.stroke();
  }
  if (opt.g25) { ctx.strokeStyle = 'rgba(120,60,35,0.55)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, 236, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); } // hidung kecil
  // mulut
  ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 8; ctx.lineCap = 'round';
  const my = 288; let m = f.mouth;
  if (f.talk) m = f.talk;
  ctx.beginPath();
  switch (m) {
    case 'smile': ctx.arc(cx, my - 22, 26, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); break;
    case 'open_smile': ctx.moveTo(cx - 30, my - 6); ctx.quadraticCurveTo(cx, my + 40, cx + 30, my - 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e57373'; ctx.beginPath(); ctx.ellipse(cx, my + 12, 12, 6, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'o': ctx.ellipse(cx, my, 12, 16, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'open': ctx.ellipse(cx, my, 17, 11, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'open_s': ctx.ellipse(cx, my, 12, 6, 0, 0, Math.PI * 2); ctx.fill(); break;
    case 'frown': ctx.arc(cx, my + 24, 22, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); break;
    case 'wavy': ctx.moveTo(cx - 24, my); for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(cx - 24 + (i - 0.5) * 12, my + (i % 2 ? -8 : 8), cx - 24 + i * 12, my); ctx.stroke(); break;
    case 'smirk': ctx.moveTo(cx - 18, my + 2); ctx.quadraticCurveTo(cx + 8, my + 6, cx + 24, my - 10); ctx.stroke(); break;
    default: ctx.moveTo(cx - 16, my); ctx.lineTo(cx + 16, my); ctx.stroke();
  }
  // kacamata
  if (opt.glasses) {
    ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 8;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + s * dx, ey, 44, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - dx + 44, ey); ctx.lineTo(cx + dx - 44, ey); ctx.stroke();
  }
  if (opt.mustache) { ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.ellipse(cx - 20, my - 22, 22, 9, 0.2, 0, Math.PI * 2); ctx.ellipse(cx + 20, my - 22, 22, 9, -0.2, 0, Math.PI * 2); ctx.fill(); }
  if (f.tear) { ctx.fillStyle = 'rgba(140,200,255,0.9)'; ctx.beginPath(); ctx.ellipse(cx + dx + 6, ey + 42 + f.tear * 30, 7, 11, 0, 0, Math.PI * 2); ctx.fill(); }
  if (f.sweat) { ctx.fillStyle = 'rgba(150,205,255,0.95)'; ctx.beginPath(); ctx.ellipse(cx + 165, ey - 60, 10, 16, 0, 0, Math.PI * 2); ctx.fill(); }
}

// ---------------- rambut / penutup kepala
function buildHair(style, color, head) {
  const g = new THREE.Group();
  const m = cel(color);
  const top = HEAD_H / 2;
  if (style === 'spiky') {
    const cap = mesh(rboxH(0.9, 0.16, 0.88, 0.07), m); cap.position.set(0, top + 0.02, -0.03); g.add(cap);
    for (let i = -1; i <= 1; i++) { const b = mesh(rboxH(0.2, 0.12, 0.22, 0.05), m); b.position.set(i * 0.24 + 0.05, top + 0.1, 0.16); b.rotation.set(-0.6, 0, i * 0.2); g.add(b); }
    const fr = mesh(rboxH(0.84, 0.12, 0.14, 0.05), m); fr.position.set(0.03, top - 0.08, 0.37); fr.rotation.set(0.35, 0, -0.08); g.add(fr);
    const back = mesh(rboxH(0.88, 0.46, 0.26, 0.08), m); back.position.set(0, top - 0.2, -0.3); g.add(back);
    for (const s of [-1, 1]) { const sd = mesh(rboxH(0.1, 0.3, 0.5, 0.04), m); sd.position.set(s * 0.43, top - 0.12, -0.06); g.add(sd); }
  } else if (style === 'bowl') {
    const c = mesh(new THREE.SphereGeometry(0.47, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); c.scale.set(1, 0.8, 1); c.position.y = top - 0.12; g.add(c);
    const rim = mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.22, 24), m); rim.position.set(0, top - 0.2, -0.0); g.add(rim);
    const back = mesh(rboxH(0.88, 0.4, 0.3, 0.12), m); back.position.set(0, top - 0.36, -0.28); g.add(back);
  } else if (style === 'curly') {
    const base = mesh(rboxH(0.9, 0.2, 0.9, 0.08), m); base.position.set(0, top + 0.02, 0); g.add(base);
    let k = 0;
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) {
      const b = mesh(rboxH(0.26, 0.24, 0.26, 0.1), m); b.position.set(x * 0.28 + ((k * 37) % 5) * 0.01, top + 0.16 + ((k * 13) % 3) * 0.03, z * 0.28); b.rotation.y = k * 0.7; g.add(b); k++;
    }
    const back = mesh(rboxH(0.9, 0.46, 0.3, 0.12), m); back.position.set(0, top - 0.2, -0.3); g.add(back);
    for (const s of [-1, 1]) { const sd = mesh(rboxH(0.14, 0.36, 0.5, 0.06), m); sd.position.set(s * 0.42, top - 0.1, -0.05); g.add(sd); }
  } else if (style === 'sidepart') {
    const cap = mesh(rboxH(0.94, 0.3, 0.92, 0.12), m); cap.position.set(0, top + 0.08, -0.02); g.add(cap);
    const sw = mesh(rboxH(0.7, 0.22, 0.42, 0.1), m); sw.position.set(0.12, top + 0.2, 0.22); sw.rotation.set(-0.2, 0, -0.18); g.add(sw);
    const back = mesh(rboxH(0.9, 0.44, 0.3, 0.1), m); back.position.set(0, top - 0.2, -0.3); g.add(back);
    for (const s of [-1, 1]) { const sd = mesh(rboxH(0.1, 0.3, 0.5, 0.04), m); sd.position.set(s * 0.43, top - 0.1, -0.06); g.add(sd); }
  } else if (style === 'teacher') {
    const cap = mesh(rboxH(0.92, 0.14, 0.9, 0.07), m); cap.position.set(0, top + 0.02, -0.03); g.add(cap);
    const back = mesh(rboxH(0.9, 0.4, 0.3, 0.1), m); back.position.set(0, top - 0.24, -0.3); g.add(back);
    for (const s of [-1, 1]) { const sd = mesh(rboxH(0.1, 0.32, 0.46, 0.04), m); sd.position.set(s * 0.43, top - 0.16, -0.07); g.add(sd); }
  } else if (style === 'helmet') {
    const hm = cel('#f2c230');
    const c = mesh(new THREE.SphereGeometry(0.49, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hm); c.scale.set(1, 0.85, 1); c.position.y = top - 0.06; g.add(c);
    const brim = mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 24), hm); brim.position.y = top - 0.05; brim.scale.z = 1.1; g.add(brim);
  } else if (style === 'kuncir') { // rambut dikuncir ke belakang
    const cap = mesh(rboxH(0.93, 0.18, 0.91, 0.08), m); cap.position.set(0, top + 0.02, -0.02); g.add(cap);
    const fr = mesh(rboxH(0.84, 0.12, 0.14, 0.05), m); fr.position.set(0.05, top - 0.07, 0.37); fr.rotation.set(0.3, 0, -0.08); g.add(fr);
    const back = mesh(rboxH(0.88, 0.42, 0.26, 0.08), m); back.position.set(0, top - 0.2, -0.3); g.add(back);
    for (const s of [-1, 1]) { const sd = mesh(rboxH(0.1, 0.3, 0.48, 0.04), m); sd.position.set(s * 0.43, top - 0.12, -0.06); g.add(sd); }
    const tie = mesh(new THREE.TorusGeometry(0.06, 0.025, 6, 12), cel('#e74c3c')); tie.position.set(0, top - 0.05, -0.47); g.add(tie);
    const tail = mesh(rboxH(0.2, 0.55, 0.18, 0.08), m); tail.position.set(0, top - 0.35, -0.52); tail.rotation.x = 0.25; g.add(tail);
  } else if (style === 'bob') { // rambut bob sebatas dagu
    const cap = mesh(rboxH(0.96, 0.22, 0.94, 0.1), m); cap.position.set(0, top + 0.04, -0.02); g.add(cap);
    const fr = mesh(rboxH(0.88, 0.16, 0.16, 0.06), m); fr.position.set(0, top - 0.08, 0.38); g.add(fr);
    const back = mesh(rboxH(0.94, 0.62, 0.3, 0.1), m); back.position.set(0, top - 0.3, -0.3); g.add(back);
    for (const s of [-1, 1]) { const sd = mesh(rboxH(0.15, 0.6, 0.62, 0.07), m); sd.position.set(s * 0.45, top - 0.3, -0.02); g.add(sd); }
  } else if (style === 'panjang') { // rambut panjang sebahu (pengganti kerudung)
    const cap = mesh(rboxH(0.94, 0.2, 0.92, 0.09), m); cap.position.set(0, top + 0.03, -0.02); g.add(cap);
    const fr = mesh(rboxH(0.86, 0.14, 0.16, 0.06), m); fr.position.set(-0.05, top - 0.07, 0.37); fr.rotation.set(0.3, 0, 0.1); g.add(fr);
    const back = mesh(rboxH(0.92, 0.95, 0.3, 0.1), m); back.position.set(0, top - 0.42, -0.3); g.add(back);
    for (const s of [-1, 1]) { const sd = mesh(rboxH(0.14, 0.85, 0.5, 0.06), m); sd.position.set(s * 0.45, top - 0.4, -0.06); g.add(sd); }
  } else if (style === 'hijab') {
    const hm = cel(color);
    const shell = mesh(new THREE.CylinderGeometry(0.49, 0.5, HEAD_H + 0.08, 28, 1, false, Math.PI * 0.32, Math.PI * 1.36), hm);
    shell.position.y = 0.02; g.add(shell);
    const cap = mesh(new THREE.SphereGeometry(0.5, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), hm); cap.scale.set(1, 0.5, 1); cap.position.y = top + 0.04; g.add(cap);
    const brow = mesh(new THREE.CylinderGeometry(0.495, 0.495, 0.16, 28, 1, false, -Math.PI * 0.34, Math.PI * 0.68), hm); brow.position.y = top - 0.02; g.add(brow);
    const chin = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 28, 1, false, -Math.PI * 0.34, Math.PI * 0.68), hm); chin.position.y = -top - 0.02; g.add(chin);
    const drape = mesh(new THREE.CylinderGeometry(0.5, 0.66, 0.6, 28), hm); drape.position.y = -top - 0.3; g.add(drape);
  }
  return g;
}

// ---------------- rambut chibi: satu cetakan halus mengikuti kepala bulat, tepi poni berjumput; ciri tiap gaya tetap
const RAMBUT_CHIBI = { // depan/samping/belakang = sudut tepi dari ubun-ubun (rad); jag = tinggi jumput poni, n = jumlah jumput, miring = poni miring
  spiky: { depan: 0.98, samping: 1.42, belakang: 1.95, jag: 0.22, n: 3.5, miring: 0.14 },
  bowl: { depan: 1.2, samping: 1.55, belakang: 1.95, jag: 0.05, n: 10 },
  curly: { depan: 0.9, samping: 1.38, belakang: 1.9, jag: 0.1, n: 4.5 },
  sidepart: { depan: 0.95, samping: 1.42, belakang: 1.92, jag: 0.06, n: 3, miring: 0.42 },
  teacher: { depan: 0.78, samping: 1.38, belakang: 1.85, jag: 0.04, n: 6, miring: 0.18 },
  kuncir: { depan: 1.02, samping: 1.5, belakang: 1.9, jag: 0.12, n: 4, miring: 0.06 },
  bob: { depan: 1.12, samping: 2.3, belakang: 2.3, jag: 0.07, n: 8 },
  panjang: { depan: 1.04, samping: 2.15, belakang: 2.35, jag: 0.1, n: 4, miring: 0.08 },
};
function rambutChibi(style, color) {
  const g = new THREE.Group(), m = cel(color, { gloss: true }), P = RAMBUT_CHIBI[style] || RAMBUT_CHIBI.spiky, R = CB.R * 1.05;
  const tri = x => { const u = 0.5 - 0.5 * Math.cos(2 * Math.PI * x); return u * u * (3 - 2 * u); }; // jumput poni membulat (bukan gigi gergaji)
  const tepi = a => { // a = sudut dari arah depan (-π..π)
    const c = Math.cos(a), f = Math.max(0, c) ** 1.6, b = Math.max(0, -c) ** 1.6;
    let th = P.samping + (P.depan - P.samping) * f + (P.belakang - P.samping) * b;
    if (Math.abs(a) < Math.PI / 2) th += P.jag * tri(a * P.n / Math.PI + 0.5) * Math.max(0, c) ** 0.7 + (P.miring || 0) * Math.sin(a) * Math.max(0, c);
    return th;
  };
  // thetaLength < π: pita terakhir tetap utuh (tanpa segitiga hilang) → tepi rambut mulus
  const geo = new THREE.SphereGeometry(R, 120, 30, 0, Math.PI * 2, 0, Math.PI - 1e-3), pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) { // baris kutub SphereGeometry bergeser setengah segmen → dikoreksi agar tepi rambut mulus
    const t = 1 - uv.getY(i), phi = (uv.getX(i) + (t < 1e-6 ? -0.5 / 120 : 0)) * Math.PI * 2; let a = phi - Math.PI / 2; a = Math.atan2(Math.sin(a), Math.cos(a));
    const th = t * tepi(a), tebal = 1 + 0.025 * Math.sin(Math.PI * t); // sedikit menggembung di tengah, menipis di tepi
    pos.setXYZ(i, -Math.cos(phi) * Math.sin(th) * R * tebal, Math.cos(th) * R * tebal, Math.sin(phi) * Math.sin(th) * R * tebal);
  }
  geo.computeVertexNormals();
  const kulit = mesh(geo, m); kulit.scale.set(CB.sx, CB.sy, CB.sz); g.add(kulit);
  const titik = (th, ph, r = R) => new THREE.Vector3(-Math.cos(ph) * Math.sin(th) * r * CB.sx, Math.cos(th) * r * CB.sy, Math.sin(ph) * Math.sin(th) * r * CB.sz);
  if (style === 'spiky') { // jabrik khas Aldo: jumput runcing pendek menyapu ke atas-belakang dari ubun-ubun depan
    [[0.3, 1.57, 1.0], [0.42, 1.05, 0.9], [0.42, 2.09, 0.9], [0.62, 0.72, 0.75], [0.62, 2.42, 0.75], [0.12, 0.5, 0.8], [0.18, 2.6, 0.8], [0.55, 4.0, 0.7], [0.55, 5.4, 0.7]].forEach(([th, ph, k]) => {
      const sp = mesh(new THREE.ConeGeometry(0.115 * k, 0.32 * k, 14), m), base = titik(th, ph, R * 0.9), tip = titik(Math.max(0.02, th - 0.55), ph, R * 1.55);
      sp.position.copy(base.clone().lerp(tip, 0.32)); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(base).normalize()); g.add(sp); });
  }
  if (style === 'curly') { // ikal: gumpalan bulat menempel rapat di permukaan rambut
    let k = 0; for (let th = 0.15; th < 1.75; th += 0.3) { const nn = Math.max(1, Math.round(Math.sin(th) * 11)); for (let j = 0; j < nn; j++) { const ph = (j + (k % 2) * 0.5) / nn * Math.PI * 2; let a = ph - Math.PI / 2; a = Math.atan2(Math.sin(a), Math.cos(a)); if (th > tepi(a) - 0.12) continue; const b = mesh(new THREE.SphereGeometry(0.115, 12, 10), m); b.position.copy(titik(th, ph, R * 1.0)); g.add(b); } k++; }
  }
  if (style === 'panjang') { // rambut panjang jatuh ke bahu di belakang + helai samping di depan telinga
    const dr = mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.78, 0.62, 28, 1, true, Math.PI * 0.55, Math.PI * 0.9), m); dr.position.y = -0.52; dr.scale.set(CB.sx, 1, CB.sz * 0.9); dr.material = m; g.add(dr);
    for (const sd of [-1, 1]) { const h = mesh(cap(0.085, 0.42, 10), m); h.position.set(sd * R * CB.sx * 0.9, -0.42, 0.16); h.rotation.z = sd * 0.08; g.add(h); }
  }
  if (style === 'kuncir') { const tie = mesh(new THREE.TorusGeometry(0.07, 0.03, 8, 14), cel('#e74c3c')); tie.position.copy(titik(1.55, -Math.PI / 2, R * 1.02)); g.add(tie); const tl = mesh(cap(0.12, 0.38, 12), m); tl.position.copy(titik(1.75, -Math.PI / 2, R * 1.12)); tl.position.y -= 0.18; tl.rotation.x = 0.35; g.add(tl); }
  if (style === 'sidepart' || style === 'teacher') { const sw = mesh(new THREE.SphereGeometry(0.2, 16, 12), m); sw.scale.set(1.5, 0.55, 0.9); sw.position.copy(titik(0.62, Math.PI / 2 + 0.45, R * 0.98)); g.add(sw); }
  return g;
}

// kedipan tak beraturan (interval 2–5 dtk, kadang kedip ganda)
function kedipan(t, seed) {
  let x = -1 + (seed * 0.37) % 1.5, i = 0; const h = (n) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
  while (x < t + 0.2 && i < 400) { if (t >= x && t < x + 0.11) return true; if (h(i) < 0.18 && t >= x + 0.2 && t < x + 0.31) return true; x += 2.0 + h(i + 50) * 3.0; i++; }
  return false;
}
// ---------------- karakter
export class Char {
  constructor(o) {
    this.o = o = {
      skin: '#c98a52', hair: '#2b2118', hairStyle: 'spiky', shirt: '#f4f2ec', sleeve: null, pants: '#6b6e75',
      shoes: '#222222', name: null, badge: true, glasses: false, skirt: null, scale: 1, collar: true, ...o,
    };
    const root = this.root = new THREE.Group();
    const s = o.scale; root.scale.setScalar(s);
    const skin = cel(o.skin), shirt = o.shirtTex ? cel('#ffffff', { map: o.shirtTex }) : cel(o.shirt), pants = cel(o.pants);
    const hips = this.hips = new THREE.Group(); hips.position.y = HIP; root.add(hips);
    // kaki
    this.legs = [];
    for (const sd of [-1, 1]) {
      const leg = new THREE.Group(); leg.position.set(sd * (GC ? 0.14 : 0.18), 0, 0); hips.add(leg);
      const th = mesh(GC ? cap(0.13, 0.12) : G25 ? cap(0.158, 0.3) : rbox(0.32, 0.44, 0.36, 0.06), pants); th.position.y = GC ? -0.13 : -0.19; leg.add(th); if (G25) { const hj = mesh(new THREE.SphereGeometry(GC ? 0.14 : 0.165, 16, 12), pants); hj.position.y = -0.02; leg.add(hj); }
      const knee = new THREE.Group(); knee.position.y = GC ? -0.29 : -0.38; leg.add(knee);
      const sh = mesh(GC ? cap(0.122, 0.09) : G25 ? cap(0.148, 0.24) : rbox(0.3, 0.36, 0.34, 0.06), o.shortLeg === sd ? skin : pants); sh.position.y = GC ? -0.1 : -0.16; knee.add(sh); if (G25) knee.add(mesh(new THREE.SphereGeometry(GC ? 0.126 : 0.152, 16, 12), o.shortLeg === sd ? skin : pants)); // lutut membulat
      if (o.shortLeg === sd) { const band = mesh(rbox(0.33, 0.14, 0.37, 0.04), cel('#f5f5f0')); band.position.y = -0.04; knee.add(band); }
      const shoe = mesh(GC ? new RoundedBoxGeometry(0.27, 0.15, 0.38, 5, 0.07) : G25 ? new RoundedBoxGeometry(0.31, 0.15, 0.46, 5, 0.07) : rbox(0.32, 0.12, 0.44, 0.05), cel(o.shoes)); shoe.position.set(0, GC ? -0.22 : -0.32, 0.05); knee.add(shoe);
      this.legs.push({ leg, knee });
    }
    if (o.skirt) {
      const sk = mesh(GC ? new THREE.CylinderGeometry(0.34, 0.46, 0.4, 24) : G25 ? new THREE.CylinderGeometry(0.4, 0.54, 0.56, 24) : new THREE.CylinderGeometry(0.42, 0.56, 0.76, 20), cel(o.skirt)); sk.position.y = GC ? -0.16 : G25 ? -0.25 : -0.36; hips.add(sk); this.skirtMesh = sk;
      if (!G25) this.legs.forEach(l => l.leg.visible = false); // 2,5D: rok selutut, betis & sepatu tetap terlihat
    }
    // badan
    const torso = this.torso = new THREE.Group(); hips.add(torso);
    const body = mesh(GC ? roundedCyl(0.34, 0.66, 0.16, 28) : G25 ? roundedCyl(0.41, 0.86, 0.17, 28) : rbox(0.82, 0.82, 0.46, 0.1), shirt); body.position.y = GC ? 0.31 : 0.42; if (G25) body.scale.z = GC ? 0.68 : 0.58; torso.add(body); // badan lonjong membulat
    if (o.collar && !o.hijab) {
      for (const sd of [-1, 1]) { const c = mesh(rbox(0.22, 0.05, 0.16, 0.02), cel(o.collarColor || o.shirt)); c.position.set(sd * 0.11, GC ? 0.6 : 0.82, GC ? 0.15 : 0.17); c.rotation.set(0.5, 0, sd * 0.5); torso.add(c); }
    }
    if (o.vest) { const v = mesh(GC ? rbox(0.72, 0.46, 0.5, 0.12) : rbox(0.86, 0.6, 0.5, 0.1), cel(o.vest)); v.position.y = GC ? 0.36 : 0.5; torso.add(v); }
    if (o.apron) { const a = mesh(GC ? rbox(0.5, 0.5, 0.04, 0.02) : rbox(0.6, 0.7, 0.04, 0.02), cel(o.apron)); a.position.set(0, GC ? 0.24 : 0.32, GC ? 0.235 : 0.24); torso.add(a); }
    if (o.jacket) { for (const sd of [-1, 1]) { const j = mesh(GC ? rbox(0.26, 0.62, 0.5, 0.1) : rbox(0.3, 0.8, 0.5, 0.08), cel(o.jacket)); j.position.set(sd * (GC ? 0.22 : 0.27), GC ? 0.31 : 0.42, 0); torso.add(j); } }
    if (o.name) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
      x.fillStyle = '#1d1d1d'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#fff'; x.font = 'bold 40px Oswald'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.name, 128, 34);
      const t = new THREE.CanvasTexture(c);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.065), flat('#fff', { map: t })); tag.position.set(GC ? 0.16 : 0.2, GC ? 0.44 : 0.6, GC ? 0.234 : G25 ? 0.212 : 0.232); if (GC) tag.scale.setScalar(0.8); torso.add(tag);
    }
    if (o.badge) {
      const b = new THREE.Mesh(new THREE.CircleGeometry(0.055, 5), flat(o.badgeColor || '#2f5fb3')); b.position.set(GC ? -0.16 : -0.2, GC ? 0.44 : 0.6, GC ? 0.234 : G25 ? 0.212 : 0.232); b.rotation.z = Math.PI / 2 / 5 * 0; torso.add(b);
      const b2 = new THREE.Mesh(new THREE.CircleGeometry(0.025, 5), flat('#f0c419')); b2.position.set(GC ? -0.16 : -0.2, GC ? 0.44 : 0.6, GC ? 0.236 : G25 ? 0.214 : 0.234); torso.add(b2);
    }
    // lengan
    this.arms = [];
    for (const sd of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(sd * (GC ? 0.4 : 0.5), GC ? 0.53 : 0.74, 0); torso.add(sh);
      const slv = cel(o.sleeve || o.shirt); const up = mesh(GC ? cap(0.105, 0.1) : G25 ? cap(0.125, 0.22) : new THREE.CylinderGeometry(0.13, 0.12, 0.42, 12), slv); up.position.y = GC ? -0.12 : -0.18; sh.add(up); if (G25) { const bh = mesh(new THREE.SphereGeometry(GC ? 0.112 : 0.128, 16, 12), slv); bh.position.y = -0.03; sh.add(bh); } // bahu membulat
      const el = new THREE.Group(); el.position.y = GC ? -0.27 : -0.38; sh.add(el);
      const fam = o.longSleeve ? slv : skin; const fa = mesh(GC ? cap(0.092, 0.08) : G25 ? cap(0.108, 0.22) : new THREE.CylinderGeometry(0.11, 0.105, 0.38, 12), fam); fa.position.y = GC ? -0.11 : -0.18; el.add(fa); if (G25) el.add(mesh(new THREE.SphereGeometry(GC ? 0.098 : 0.116, 14, 10), fam)); // siku menekuk halus
      const hand = new THREE.Group(); hand.position.y = GC ? -0.28 : -0.42; el.add(hand); if (GC) hand.scale.setScalar(0.92);
      const hm = mesh(new THREE.SphereGeometry(0.14, 16, 12), skin); hm.scale.set(1, 1.1, 0.9); hand.add(hm);
      if (G25) { hm.scale.set(0.92, 1.08, 0.78); const ib = mesh(cap(0.045, 0.08, 10), skin); ib.position.set(-sd * 0.085, 0.02, 0.07); ib.rotation.set(0.5, 0, -sd * 0.6); hand.add(ib);
        const jari = new THREE.Group(); jari.position.set(0, -0.06, 0.06); hand.add(jari); for (let q = -1; q <= 1; q++) { const jf = mesh(cap(0.034, 0.07, 8), skin); jf.position.set(q * 0.055, -0.05, 0); jari.add(jf); } hand.userData.jari = jari; hand.userData.ib = ib; } // telapak + ibu jari + jari yang bisa menggenggam
      if (o.wristband && sd === -1) { const wb = mesh(new THREE.CylinderGeometry(GC ? 0.1 : 0.12, GC ? 0.1 : 0.12, 0.08, 12), cel(o.wristband)); wb.position.y = GC ? -0.22 : -0.34; el.add(wb); }
      this.arms.push({ sh, el, hand });
    }
    // kepala
    const neck = this.neck = new THREE.Group(); neck.position.y = GC ? CB.neck : 0.84; torso.add(neck);
    const head = this.head = new THREE.Group(); head.position.y = GC ? CB.headUp : HEAD_H / 2 + 0.02; neck.add(head);
    if (GC) { const hs = mesh(new THREE.SphereGeometry(CB.R, 48, 32), skin); hs.scale.set(CB.sx, CB.sy, CB.sz); head.add(hs);
      for (const sd of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.1, 14, 10), skin); ear.scale.set(0.5, 0.9, 0.75); ear.position.set(sd * CB.R * CB.sx * 0.99, -0.06, 0); head.add(ear); }
      const hd = mesh(new THREE.SphereGeometry(0.062, 16, 12), cel(new THREE.Color(o.skin).multiplyScalar(0.93).getStyle())); hd.scale.set(1.15, 0.9, 0.8); hd.position.set(0, -0.11, CB.R * CB.sz * 0.985); head.add(hd); } // hidung bulat kecil
    else head.add(mesh(roundedCyl(HEAD_R, HEAD_H, G25 ? 0.17 : 0.12), skin));
    if (G25 && !GC) for (const sd of [-1, 1]) { const ear = mesh(new THREE.SphereGeometry(0.085, 14, 10), skin); ear.scale.set(0.55, 1, 0.8); ear.position.set(sd * 0.415, -0.03, -0.02); head.add(ear); } // telinga kecil
    // wajah
    this.faceCanvas = document.createElement('canvas'); this.faceCanvas.width = FACE_W; this.faceCanvas.height = FACE_H;
    this.faceCtx = this.faceCanvas.getContext('2d');
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas); this.faceTex.anisotropy = 4;
    const fm = flat('#fff', { map: this.faceTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const fg = GC ? new THREE.SphereGeometry(CB.R + 0.004, 48, 24, Math.PI / 2 - 0.95, 1.9, 1.02, 1.3) : new THREE.CylinderGeometry(HEAD_R + 0.003, HEAD_R + 0.003, HEAD_H - 0.18, 32, 1, true, -1.05, 2.1);
    const face = new THREE.Mesh(fg, fm); if (GC) face.scale.set(CB.sx, CB.sy, CB.sz); face.renderOrder = 2; head.add(face);
    if (o.hairStyle) head.add(GC && !['helmet', 'hijab'].includes(o.hairStyle) ? rambutChibi(o.hairStyle, o.hair) : buildHair(o.hairStyle, o.hair, head));
    this.faceKey = ''; this.expr = 'netral'; this.talking = false; this.lookX = 0;
    this.setFace('netral', 0);
    this.pose = {};
  }
  act(pose, face, t, talking = false, seed = 0, extra) {
    this.talking = talking; this.applyPose(addPose(pose, idle(t, seed))); this.setFace(face, t, extra); return this;
  }
  // props pada tangan: side -1 = kanan, 1 = kiri
  handOf(side = -1) { return this.arms[side === -1 ? 0 : 1].hand; }

  setFace(expr, t = 0, extra = {}) {
    let f = typeof expr === 'string' ? { ...PRESETS[expr] } : { ...expr };
    Object.assign(f, extra);
    // kedip
    const kedip = G25 ? kedipan(t, this.o.blinkSeed || 0) : ((t + (this.o.blinkSeed || 0)) % 3.3) < 0.1;
    if (f.eyes !== 'closed' && f.eyes !== 'happy' && (kedip || f.blink) && !f.noBlink) f.eyes = 'closed';
    if (this.talking && this.amp !== undefined && this.amp !== null) { // mulut mengikuti volume audio
      const a = this.amp; const keep = f.mouth === 'open_smile' && a > 0.2; f.talk = keep ? 'open_smile' : a > 0.55 ? 'open' : a > 0.32 ? (Math.floor(t * 7) % 3 === 0 ? 'o' : 'open') : a > 0.14 ? 'open_s' : null; if (!f.talk) delete f.talk;
    } else if (this.talking) {
      const k = Math.sin(t * 22) + Math.sin(t * 13.7) * 0.6;
      f.talk = k > 0.5 ? 'open' : k > -0.3 ? 'open_s' : null;
      if (!f.talk) delete f.talk;
    }
    const key = JSON.stringify(f);
    if (key === this.faceKey) return;
    this.faceKey = key;
    drawFace(this.faceCtx, f, { skin: this.o.skin, glasses: this.o.glasses, mustache: this.o.mustache, blush: this.o.blush, g25: G25, chibi: GC });
    this.faceTex.needsUpdate = true;
  }

  // pose = objek sudut (radian). Kunci: hipsY, hipsX, torsoX, torsoY, torsoZ, headX, headY, headZ,
  // shR:[x,y,z], elR, shL:[x,y,z], elL, legR, kneeR, legL, kneeL
  applyPose(p) {
    const d = (k, v = 0) => (p[k] ?? v);
    this.hips.position.y = d('hipsY', HIP);
    this.hips.position.z = d('hipsZ', 0);
    this.hips.rotation.set(d('hipsX'), d('hipsY_rot'), d('hipsZ_rot'));
    this.torso.rotation.set(d('torsoX'), d('torsoY'), d('torsoZ'));
    this.neck.rotation.set(d('headX'), d('headY'), d('headZ'));
    const [R, L] = this.arms;
    const sR = p.shR || [0, 0, -0.08], sL = p.shL || [0, 0, 0.08];
    R.sh.rotation.set(...sR); L.sh.rotation.set(...sL);
    R.el.rotation.set(d('elR', -0.1), 0, 0); L.el.rotation.set(d('elL', -0.1), 0, 0);
    if (G25) { // tumpuan pinggul, bahu naik/turun, squash-stretch ringan, genggaman jari
      this.hips.position.x = d('hipsXp'); const st = d('stretch'); this.torso.scale.set(1 - st * 0.5, 1 + st, 1 - st * 0.5);
      R.sh.position.y = 0.74 + d('bahuR', d('bahu')); L.sh.position.y = 0.74 + d('bahuL', d('bahu')); { const si = d('bahuIn'), sf = d('bahuMaju'); R.sh.position.x = Math.sign(R.sh.position.x) * (0.5 - si); L.sh.position.x = Math.sign(L.sh.position.x) * (0.5 - si); R.sh.position.z = sf + d('bahuMajuR'); L.sh.position.z = sf; }
      for (const [A, g] of [[R, d('gripR', 0.15)], [L, d('gripL', 0.15)]]) { const j = A.hand.userData.jari; if (j) j.rotation.x = 0.2 + g * 1.5; const ib = A.hand.userData.ib; if (ib) ib.rotation.x = 0.5 + g * 0.6; } }
    const [lr, ll] = [this.legs[0], this.legs[1]];
    lr.leg.rotation.set(d('legR'), 0, d('legRz')); lr.knee.rotation.set(d('kneeR'), 0, 0);
    ll.leg.rotation.set(d('legL'), 0, d('legLz')); ll.knee.rotation.set(d('kneeL'), 0, 0);
  }
}

// ---------------- pustaka pose
export const POSES = {
  berdiri: {},
  duduk: { hipsY: 0.5, legR: -1.57, kneeR: 1.57, legL: -1.57, kneeL: 1.57 },
  hp: { shR: [-0.55, 0, 0.32], elR: -1.45, headX: 0.38 },               // pegang HP di depan dada, lihat ke bawah
  hpDua: { shR: [-0.55, 0, 0.36], elR: -1.45, shL: [-0.55, 0, -0.36], elL: -1.45, headX: 0.38 },
  hpAngkat: { shR: [-1.15, 0, 0.2], elR: -1.25, headX: 0.05 },          // tunjukkan HP ke depan
  serahkan: { shR: [-1.35, 0, 0.1], elR: -0.2 },
  tunjuk: { shR: [-1.45, 0, 0.05], elR: -0.05 },
  dagu: { shR: [-0.7, 0, 0.35], elR: -2.2, headX: 0.05 },
  jongkok: { hipsY: 0.33, legR: -2.0, kneeR: 2.5, legL: -1.8, kneeL: 2.4, torsoX: 0.35, headX: 0.2 },
  naik: { hipsY: 0.5, legR: -1.2, kneeR: 1.3, legL: -1.2, kneeL: 1.3, shR: [-1.15, 0, 0.3], elR: -0.35, shL: [-1.15, 0, -0.3], elL: -0.35, torsoX: 0.15 },
  bonceng: { hipsY: 0.5, legR: -1.2, kneeR: 1.3, legL: -1.2, kneeL: 1.3, shR: [-0.5, 0, 0.1], elR: -0.9, shL: [-0.5, 0, -0.1], elL: -0.9 },
  pinggang: { shR: [0.5, 0, -0.5], elR: -1.9, shL: [0.5, 0, 0.5], elL: -1.9, torsoX: -0.1 },
  minum: { shR: [-0.6, 0, 0.35], elR: -1.6, headX: 0.05 },
  gitar: { hipsY: 0.5, legR: -1.57, kneeR: 1.57, legL: -1.57, kneeL: 1.57, shR: [-0.55, 0, 0.5], elR: -1.25, shL: [-1.2, 0, -0.05], elL: -0.75, headX: 0.25 },
  mic: { shR: [-0.6, 0, 0.45], elR: -2.1, shL: [-0.3, 0, -0.6], elL: -0.6, headX: -0.15 },
  sorak: { shR: [-2.9, 0, -0.3], elR: -0.2, shL: [-2.9, 0, 0.3], elL: -0.2, headX: -0.25 },
  tepukBahu: { shR: [-1.5, 0, 0.6], elR: -0.5 },
  jabat: { shR: [-1.1, 0, 0.15], elR: -0.4 },
  lingkar: { shR: [-1.4, 0, 0.2], elR: -0.2, shL: [-0.2, 0, 0.1] },
  drum: { hipsY: 0.55, legR: -1.57, kneeR: 1.57, legL: -1.57, kneeL: 1.57, shR: [-0.9, 0, 0.35], elR: -0.9, shL: [-0.9, 0, -0.35], elL: -0.9, headX: 0.15 },
  keyboard: { shR: [-0.75, 0, 0.3], elR: -0.75, shL: [-0.75, 0, -0.3], elL: -0.75, headX: 0.3, torsoX: 0.08 },
  gitarBerdiri: { shR: [-0.55, 0, 0.5], elR: -1.25, shL: [-1.2, 0, -0.05], elL: -0.75, headX: 0.2 },
  vokal: { shR: [-1.1, 0, 0.45], elR: -1.5, shL: [-1.1, 0, -0.45], elL: -1.5, headX: -0.08 },
  micDua: { shR: [-0.75, 0, 0.42], elR: -1.75, shL: [-0.75, 0, -0.42], elL: -1.75, headX: 0.0 },
  angkat: { shR: [-0.75, 0, 0.18], elR: -0.9, shL: [-0.75, 0, -0.18], elL: -0.9, torsoX: -0.06 },
  senter: { shR: [-2.75, 0, -0.15], elR: -0.2 },
  jempol: { shR: [-1.3, 0, 0.15], elR: -1.2 },
  peluk: { shR: [-1.35, 0, 0.75], elR: -1.2, shL: [-1.35, 0, -0.75], elL: -1.2, headX: 0.1 },
  garuk: { shR: [-2.6, 0, 0.5], elR: -1.6, headX: 0.15, headZ: -0.1 },
  telinga: { shR: [-2.1, 0, 0.1], elR: -2.1, headZ: -0.15 },
  tunjukMata: { shR: [-1.0, 0, 0.55], elR: -2.3 },
  lehar: { shR: [-1.0, 0, 0.5], elR: -2.2, headX: 0.15 },
  gemetar: { legR: 0.06, legL: -0.06, kneeR: 0.15, kneeL: 0.15, shR: [-0.75, 0, 0.42], elR: -1.75, shL: [-0.75, 0, -0.42], elL: -1.75, torsoX: 0.12, headX: 0.2 },
  silau: { shR: [-2.4, 0, 0.35], elR: -1.9, headX: -0.15 },
  bawaGitar: { shR: [-0.35, 0, 0.12], elR: -0.25 },
  akustikBerdiri: { shR: [-0.55, 0, 0.5], elR: -1.25, shL: [-1.2, 0, -0.05], elL: -0.75, headX: 0.2 },
  sodorMic: { shR: [-1.45, 0, 0.1], elR: -0.25 },
  ngeri: { torsoX: -0.22, headX: -0.2, shR: [-0.9, 0, 0.3], elR: -1.4, shL: [-0.9, 0, -0.3], elL: -1.4 },
  usap: { shR: [0.15, 0, 0.3], elR: -0.5, shL: [0.15, 0, -0.3], elL: -0.5, headX: 0.35 },
  lambai: { shR: [-2.7, 0, -0.25], elR: -0.4 },
  tepukTangan: { shR: [-1.0, 0, 0.45], elR: -1.3, shL: [-1.0, 0, -0.45], elL: -1.3 },
  kipas: { shR: [-1.2, 0, 0.2], elR: -0.9 },
  rangkulKiri: { shL: [-0.35, 0, 1.25], elL: -0.55 },
  rangkulKanan: { shR: [-0.35, 0, -1.25], elR: -0.55 },
  rangkul: { shR: [-0.4, 0, -1.25], elR: -0.6, shL: [-0.4, 0, 1.25], elL: -0.6 },
  tunduk: { headX: 0.45, torsoX: 0.08, shR: [0.05, 0, -0.05], shL: [0.05, 0, 0.05] },
  silang: { shR: [-0.6, 1.2, 0.15], elR: -1.5, shL: [-0.5, -1.2, -0.15], elL: -1.5, gripR: 0, gripL: 0, bahuIn: 0.2, bahuMaju: 0.15, bahuMajuR: 0.06 }, // lipat tangan: lengan bawah bersilang mendatar, tangan terselip di lengan atas
  tanganMeja: { shR: [-0.75, 0, 0.18], elR: -0.9, shL: [-0.75, 0, -0.18], elL: -0.9 },
  // seri Satu Tangkapan Layar
  pelukLutut: { hipsY: 0.32, legR: -2.25, kneeR: 2.55, legL: -2.25, kneeL: 2.55, torsoX: 0.3, headX: 0.12, shR: [-0.95, 0, 0.42], elR: -0.95, shL: [-0.95, 0, -0.42], elL: -0.95 },
  dudukTangga: { hipsY: 0.34, legR: -1.95, kneeR: 2.2, legL: -1.95, kneeL: 2.2, torsoX: 0.14, shR: [-0.55, 0, 0.12], elR: -0.85, shL: [-0.55, 0, -0.12], elL: -0.85, headX: 0.05 },
  bela: { shR: [-1.3, 0, 0.4], elR: -1.35, shL: [-1.3, 0, -0.4], elL: -1.35, torsoX: -0.1, headX: -0.06 },
  saku: { shR: [0.14, 0, 0.14], elR: -0.38, shL: [0.14, 0, -0.14], elL: -0.38, headX: 0.05 },
  sodorHp: { shR: [-1.45, 0, 0.05], elR: -0.45, headX: 0.05 },
  rebahHp: { shR: [-2.05, 0, 0.32], elR: -1.05, shL: [-2.05, 0, -0.32], elL: -1.05, headX: -0.12 },
  // seri Salah Ucap di Depan Lab
  kunciHp: { shR: [-0.55, 0, 0.32], elR: -1.45, headX: 0.38 },
  potret: { shR: [-1.45, 0, 0.12], elR: -0.9, shL: [-1.35, 0, -0.18], elL: -1.05, headX: 0.05 }, sandarKursi: { torsoX: -0.18, headX: -0.06, shR: [0.1, 0, 0.25], elR: -0.3, shL: [0.1, 0, -0.25], elL: -0.3 },
  duaBotol: { shR: [-0.5, 0, 0.3], elR: -1.0, shL: [-0.5, 0, -0.3], elL: -1.0 }, pisang: { shR: [-0.8, 0, 0.3], elR: -1.8, headX: 0.15 }, geserPiring: { shR: [-1.0, 0, -0.1], elR: -0.4, torsoX: 0.12, headX: 0.25 },
  lambaiPamit: { shR: [-2.6, 0, 0.35], elR: -0.5 }, masuk: {}, keluar: {},
  uang: { shR: [-0.6, 0, 0.25], elR: -1.5, headX: 0.3 }, serahUang: { shR: [-1.3, 0, 0.1], elR: -0.35 }, terimaUang: { shR: [-1.1, 0, 0.2], elR: -0.6, headX: 0.2 },
  menu: { shR: [-0.75, 0, 0.3], elR: -1.5, shL: [-0.75, 0, -0.3], elL: -1.5, headX: 0.35 }, catat: { shR: [-0.75, 0, 0.25], elR: -1.6, shL: [-0.8, 0, -0.25], elL: -1.5, headX: 0.35 }, dompet: { shR: [-0.6, 0, 0.25], elR: -1.5, headX: 0.35 },
  bukaStruk: { shR: [-0.75, 0, 0.25], elR: -1.5, headX: 0.35 },
  berhelm: {}, datang1: {}, datang2: {}, bawaKantong: { shR: [0.1, 0, 0.18], elR: -0.15 },
  duaGelas: { shR: [-0.95, 0, 0.3], elR: -1.25, shL: [-0.95, 0, -0.3], elL: -1.25 }, tehPegang: { shR: [-0.6, 0, 0.25], elR: -1.45 }, melaju: {},
  tulis: { shR: [-0.95, 0, 0.12], elR: -0.75, shL: [-0.7, 0, -0.2], elL: -0.95, headX: 0.3, torsoX: 0.1 }, lihatJam: { headX: -0.25, headY: -0.45, torsoY: -0.12 },
  usapMata: { shR: [-1.0, 0, 0.42], elR: -2.4, headX: 0.25, torsoX: 0.1 }, serahPulpen: { shR: [-1.25, 0, -0.25], elR: -0.35, headY: -0.3 },
  roti: { shR: [-0.7, 0, 0.3], elR: -1.45 }, taruhRoti: { shR: [-0.25, 0, 0.2], elR: -0.9, headX: 0.25 }, botolMinum: { shR: [-0.9, 0, 0.3], elR: -2.4, headX: -0.25 }, botolTurun: { shR: [-0.35, 0, 0.2], elR: -1.1, headX: 0.05 },
  jam: { shL: [-1.0, 0, -0.45], elL: -1.6, shR: [-0.7, 0, 0.4], elR: -1.2, headX: 0.5, headY: 0.25 }, tegak: { headX: -0.05, torsoX: -0.06 }, hela: { torsoX: 0.12, headX: 0.2, shR: [0.05, 0, 0.1], shL: [0.05, 0, -0.1] },
  tanganKeLaptop: { shR: [-0.95, 0, 0.15], elR: -0.5, torsoX: 0.12 }, bukaRoti: { shR: [-0.95, 0, 0.35], elR: -1.5, shL: [-0.95, 0, -0.35], elL: -1.5, headX: 0.32 },
  hadapKamera: { shR: [-0.25, 0, 0.12], elR: -0.5, shL: [-0.25, 0, -0.12], elL: -0.5 },
  bukuTerbuka: { shR: [-0.75, 0, 0.18], elR: -0.9, shL: [-0.75, 0, -0.18], elL: -0.9, headX: 0.2 }, tutupBuku: { shR: [-0.85, 0, 0.1], elR: -0.8, shL: [-0.75, 0, -0.18], elL: -0.9, headX: 0.25 }, bukuTutup: { shR: [-0.75, 0, 0.18], elR: -0.9, shL: [-0.75, 0, -0.18], elL: -0.9 },
  taruhBerkas: { shL: [-0.55, 0, -0.75], elL: -0.35, torsoZ: 0.12, headY: 0.45, headX: 0.25 }, rotiMakan: { shR: [-0.75, 0, 0.32], elR: -2.25, headX: 0.02 }, botol: { shR: [-0.55, 0, 0.25], elR: -1.55 },
  tutupMulut: { shR: [-0.85, 0, 0.35], elR: -2.35, headX: 0.12 }, dongak: { headX: -0.5, torsoX: -0.08 }, ketuk: { shR: [-1.35, 0, 0.2], elR: -1.5 },
  angkatTangan: { shR: [-2.8, 0, 0.15], elR: -0.25 }, tawaTunduk: { torsoX: 0.4, headX: 0.35, shR: [-0.5, 0, 0.3], elR: -1.3, shL: [-0.5, 0, -0.3], elL: -1.3 },
  condong: { torsoX: 0.22, headX: -0.05, shR: [-0.3, 0, 0.1], elR: -0.9, shL: [-0.3, 0, -0.1], elL: -0.9 },
  sandar: { torsoX: -0.06, headX: 0.32, shR: [-0.55, 0, 0.32], elR: -1.45 },
  bawa: { shR: [-0.45, 0, 0.2], elR: -1.3, shL: [-0.45, 0, -0.2], elL: -1.3 },
  kerja: { shR: [-2.6, 0, 0.1], elR: -0.5, shL: [-2.5, 0, -0.1], elL: -0.6, headX: -0.5 },
  dorong: { torsoX: 0.35, shR: [-1.5, 0, 0.1], elR: -0.1, shL: [-1.5, 0, -0.1], elL: -0.1, legR: -0.6, kneeR: 0.3, legL: 0.5, kneeL: 0.2 },
  jatuh: { hipsY: 0.3, hipsX: -1.45, shR: [-2.6, 0, -0.5], elR: -0.2, shL: [-2.6, 0, 0.5], elL: -0.2, legR: -0.2, legL: 0.1, headX: -0.3 },
  tengok: { headY: 0.7 },
  angguk: {},
  mengetik: { shR: [-0.5, 0, 0.4], elR: -1.5, shL: [-0.5, 0, -0.4], elL: -1.5, headX: 0.42 },
};

export function mixPose(a, b, k) {
  const o = {}; const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  const defArr = (key) => key === 'shR' ? [0, 0, -0.08] : [0, 0, 0.08];
  for (const key of keys) {
    const A = a[key], B = b[key];
    if (key.startsWith('sh')) { const x = A || defArr(key), y = B || defArr(key); o[key] = x.map((v, i) => lerp(v, y[i], k)); }
    else { const def = key === 'hipsY' ? HIP : (key.startsWith('el') ? -0.1 : 0); o[key] = lerp(A ?? def, B ?? def, k); }
  }
  return o;
}
export function combine(...ps) { return Object.assign({}, ...ps); }

// siklus jalan/lari prosedural (t detik)
// Langkah berbasis jarak (season baru): pose kaki ditentukan oleh jarak yang sudah ditempuh, bukan oleh jam,
// sehingga kaki tumpu diam terhadap lantai, langkah pertama & terakhir setengah langkah dari/ke posisi berdiri,
// dan siklus berhenti tepat saat tubuh berhenti. s = jarak tempuh (m), D = jarak total (m).
export function langkahPose(s, D, o = {}) {
  const L = GC ? 0.52 : 0.7, Am = o.A || 0.4, sk = o.skala || 1; s /= sk; D /= sk; // L = pivot pinggul → pergelangan kaki (satuan tokoh)
  if (!(D > 0.05)) return {};
  const n = Math.max(2, Math.round(D / (2 * L * Math.sin(Am))) + 1), sA = Math.min(0.6, D / (2 * L * (n - 1))), A = Math.asin(sA);
  s = Math.max(0, Math.min(D, s));
  const len = k => (k === 0 || k === n - 1) ? L * sA : 2 * L * sA;
  let k = 0, S = 0; while (k < n - 1 && s > S + len(k) + 1e-9) { S += len(k); k++; }
  const a = k === 0 ? 0 : A, prevB = k === 0 ? 0 : A, nextA = k === n - 1 ? 0 : A, fr = Math.max(0, Math.min(1, (s - S) / len(k)));
  const th = Math.asin(Math.max(-1, Math.min(1, Math.sin(a) - (s - S) / L))); // sudut kaki tumpu (+ = di depan pinggul), kaki tetap di lantai
  const e = (1 - Math.cos(Math.PI * fr)) / 2, sw = -prevB + (nextA + prevB) * e, angkat = Math.sin(Math.PI * fr) * Math.min(1, (prevB + nextA) / (2 * A || 1));
  const kanan = k % 2 === 0; // kaki kanan menumpu pada setengah siklus genap
  const legR = -(kanan ? th : sw), legL = -(kanan ? sw : th);
  const kneeR = kanan ? 0.04 : 0.1 + angkat * 0.95, kneeL = kanan ? 0.1 + angkat * 0.95 : 0.04;
  const gerak = Math.min(1, s / 0.25, (D - s) / 0.25 + 0.15); // ayunan tangan & putaran badan muncul setelah mulai melangkah, mereda saat berhenti
  const putar = (legL - legR);
  return { hipsY: HIP - L * (1 - Math.cos(th)) - 0.012 * angkat, // pinggul tidak diputar/digeser: kaki tumpu tetap di tempatnya; badan atas yang mengimbangi
    torsoY: -putar * 0.24 * gerak, torsoZ: (kanan ? 1 : -1) * 0.025 * Math.sin(Math.PI * fr) * gerak, torsoX: 0.05 * gerak, headY: putar * 0.04 * gerak,
    legR, legL, kneeR, kneeL, shR: [legL * 0.85 * gerak, 0, -0.1], shL: [legR * 0.85 * gerak, 0, 0.1],
    elR: -0.2 - Math.max(0, -legL) * 0.7 * gerak, elL: -0.2 - Math.max(0, -legR) * 0.7 * gerak, gripR: 0.35, gripL: 0.35 };
}
export function walkPose(t, speed = 1, run = false) {
  if (G25 && !run) { const f = t * 5.4 * speed, sn = Math.sin(f), cs = Math.cos(f);
    const a = sn * 0.46; // paha
    const lutR = Math.max(0, Math.sin(f - 1.1)) * 0.95 + 0.12 * Math.max(0, cs), lutL = Math.max(0, Math.sin(f + Math.PI - 1.1)) * 0.95 + 0.12 * Math.max(0, -cs);
    return { hipsY: HIP - 0.025 + Math.abs(cs) * 0.035, hipsZ_rot: sn * 0.045, hipsXp: sn * 0.025, hipsY_rot: sn * 0.08, torsoY: -sn * 0.14, torsoX: 0.05, torsoZ: -sn * 0.02, headY: sn * 0.05, headX: -0.02 + Math.abs(cs) * 0.015,
      legR: a, legL: -a, kneeR: lutR, kneeL: lutL, shR: [-a * 0.85, 0, -0.1], shL: [a * 0.85, 0, 0.1], elR: -0.25 - Math.max(0, -a) * 0.9, elL: -0.25 - Math.max(0, a) * 0.9, gripR: 0.35, gripL: 0.35 }; }
  const f = t * (run ? 9 : 6) * speed;
  const a = Math.sin(f) * (run ? 0.9 : 0.5);
  return {
    hipsY: HIP + Math.abs(Math.cos(f)) * (run ? 0.06 : 0.03), torsoX: run ? 0.25 : 0.03,
    legR: a, legL: -a, kneeR: Math.max(0, -Math.sin(f + 0.8)) * (run ? 1.2 : 0.6), kneeL: Math.max(0, Math.sin(f + 0.8)) * (run ? 1.2 : 0.6),
    shR: [-a * 0.8, 0, -0.1], shL: [a * 0.8, 0, 0.1], elR: run ? -1.3 : -0.3, elL: run ? -1.3 : -0.3,
  };
}
// napas & goyang idle
export function idle(t, seed = 0) {
  if (G25) { const br = Math.sin(t * 1.55 + seed); return { torsoX: br * 0.007, bahu: br * 0.005, headX: -br * 0.004, headZ: noise1(t * 0.18, seed + 3) * 0.008 }; } // 2,5D: napas pelan, tanpa goyang terus-menerus
  return { torsoZ: noise1(t * 0.6, seed) * 0.015, headZ: noise1(t * 0.5, seed + 3) * 0.03, headY: noise1(t * 0.4, seed + 7) * 0.05 };
}
export function addPose(base, add) {
  const o = { ...base };
  for (const k in add) {
    if (Array.isArray(add[k])) { const base = o[k] || (k === 'shR' ? [0, 0, -0.08] : [0, 0, 0.08]); o[k] = base.map((v, i) => v + add[k][i]); }
    else o[k] = (o[k] ?? (k === 'hipsY' ? HIP : 0)) + add[k];
  }
  return o;
}
