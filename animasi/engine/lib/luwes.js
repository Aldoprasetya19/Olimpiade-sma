// Animasi luwes: keyframe ber-easing (antisipasi, percepatan/perlambatan, overshoot), lapisan gestur, denyut reaksi.
import { HIP, mixPose, addPose } from './char.js';

const cl = (x) => Math.max(0, Math.min(1, x));
export const E = {
  lin: (k) => k,
  io: (k) => k * k * (3 - 2 * k),                       // pelan–cepat–pelan
  out: (k) => 1 - Math.pow(1 - k, 3),                   // cepat lalu melambat (gerak reaktif)
  in: (k) => k * k * k,                                 // pelan lalu cepat (jatuh / dorong)
  back: (k) => { const c = 1.6, x = k - 1; return 1 + (c + 1) * x * x * x + c * x * x; }, // melewati sedikit lalu kembali (follow-through)
  soft: (k) => 1 - Math.pow(1 - k, 2),
};
// track([[t, pose, ease], ...]) → fungsi(t) → pose; setiap kunci punya easing menuju kunci itu
export function track(keys) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, p1, e] = keys[i];
      if (t < t1) { const [t0, p0] = keys[i - 1]; const u = cl((t - t0) / Math.max(1e-4, t1 - t0)); return mixPose(p0, p1, (E[e] || E.io)(u)); }
    }
    return keys[keys.length - 1][1];
  };
}
// denyut: naik cepat (a dtk, ease-out) lalu turun perlahan (d dtk, ease-in-out); 0 di luar
export function denyut(t, t0, a = 0.12, d = 0.45) {
  const x = t - t0; if (x <= 0 || x >= a + d) return 0;
  return x < a ? E.out(x / a) : 1 - E.io((x - a) / d);
}
// lapisan aditif berbobot
export function tambah(base, add, w = 1) {
  if (!w) return base; const o = {};
  for (const k in add) o[k] = Array.isArray(add[k]) ? add[k].map(v => v * w) : add[k] * w;
  return addPose(base, o);
}
// gestur bicara dari ketukan kata: angguk kecil di kata bertekanan, satu gerak tangan tiap beberapa ketukan, alis naik di akhir pertanyaan
export function gesturBicara(t, beats, o = {}) {
  let p = {}; const tangan = o.tangan ?? 'R';
  beats.forEach((b, i) => {
    const k = denyut(t, b.t - 0.05, 0.14, 0.5) * (b.kuat ?? 0.6);
    if (k) p = tambah(p, { headX: 0.07, torsoX: 0.02, bahu: 0.012 }, k);
    if (b.tangan) { const h = denyut(t, b.t - 0.25, 0.3, 0.9); // tangan terangkat sedikit sebelum kata (antisipasi), ditahan, turun pelan
      if (h) p = tambah(p, tangan === 'R' ? { shR: [-0.55, 0, 0.25], elR: -0.9, gripR: -0.15, torsoY: -0.06 } : { shL: [-0.55, 0, -0.25], elL: -0.9, gripL: -0.15, torsoY: 0.06 }, h); }
    if (b.tanya) { const q = denyut(t, b.t, 0.2, 0.8); if (q) p = tambah(p, { headZ: 0.1, headX: -0.05 }, q); }
  });
  return p;
}
// mendengarkan: angguk pelan di ujung frasa lawan bicara
export function gesturDengar(t, ujung) {
  let p = {}; ujung.forEach(u => { const k = denyut(t, u + 0.15, 0.2, 0.5); if (k) p = tambah(p, { headX: 0.09, torsoX: 0.015 }, k); }); return p;
}
export { HIP };
