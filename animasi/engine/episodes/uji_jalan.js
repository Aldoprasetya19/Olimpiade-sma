// Uji season baru (kamera diam): jalan tanpa meluncur, berhenti jelas, duduk & berdiri bertumpu, menoleh karena dipanggil.
import * as THREE from 'three';
import { SETS } from '../lib/sets.js';
import { CAST, santai } from '../lib/cast.js';
import { POSES, HIP, combine, mixPose, langkahPose } from '../lib/char.js';
import { tambah, E } from '../lib/luwes.js';

const DUR = 14;
const cl = (x) => Math.max(0, Math.min(1, x));
const io = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const trap = (q, r = 0.22) => { q = cl(q); const v = 1 / (1 - r); if (q < r) return v * q * q / (2 * r); if (q > 1 - r) return 1 - v * (1 - q) * (1 - q) / (2 * r); return v * (q - r / 2); };
function jalur(pts) { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; } return { pts, seg, L }; }
function di(J, s) { s = Math.max(0, Math.min(J.L, s)); let acc = 0; for (let i = 0; i < J.seg.length; i++) { if (s <= acc + J.seg[i] || i === J.seg.length - 1) { const u = J.seg[i] ? (s - acc) / J.seg[i] : 1; const A = J.pts[i], B = J.pts[i + 1]; return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]; } acc += J.seg[i]; } }
const arah = (J, s) => { const a = di(J, s - 0.15), b = di(J, s + 0.4); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
const lerpA = (a, b, k) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * k; };

// rencana gerak Aldo
const KURSI = [-1.5, -2.2], DEPAN_KURSI = [-1.5, -1.5];
const J1 = jalur([[2.4, 0.9], [0.2, -0.9], DEPAN_KURSI]);          // ke depan kursi
const J2 = jalur([DEPAN_KURSI, [-0.1, -1.4]]);                        // berdiri lalu ke Gelly
const T = { jalan1: [0.8, 4.4], duduk: [4.7, 6.0], panggil: 6.8, berdiri: [9.2, 10.3], jalan2: [10.6, 12.4] };

export const shots = [{
  t0: 0, t1: DUR,
  build(S) {
    SETS.kamar(S.scene, { sore: true, kursiTamu: true, kursiBalik: true });
    const kt = S.scene.getObjectByName('kursiTamu'); kt.position.set(0.9, 0, -1.9); kt.rotation.y = -Math.PI / 2 - 0.4;
    const aldo = CAST.aldo(santai('aldo')), gelly = CAST.gelly(santai('gelly'));
    S.add(aldo, [J1.pts[0][0], 0, J1.pts[0][1]], 0); S.add(gelly, [0.9, 0, -1.9], -Math.PI / 2 - 0.4);
    S.camMove(0, { pos: [0.6, 2.6, 4.6], look: [-0.2, 0.9, -1.4], fov: 58 }); // KAMERA DIAM
    const kaki = (c) => c.legs.map(l => { const v = new THREE.Vector3(0, -0.32, 0.05); l.knee.localToWorld(v); return v; });
    return (lt, k, t) => {
      let pa = POSES.berdiri, x = J1.pts[0][0], z = J1.pts[0][1], r = arah(J1, 0), face = 'senyum', fx = {};
      if (t >= T.jalan1[0] && t < T.jalan1[1] + 0.01) { const q = (t - T.jalan1[0]) / (T.jalan1[1] - T.jalan1[0]), sj = trap(q) * J1.L; [x, z] = di(J1, sj); r = arah(J1, sj); pa = langkahPose(sj, J1.L); fx.look = 0; }
      if (t >= T.jalan1[1]) { [x, z] = DEPAN_KURSI; r = arah(J1, J1.L); }
      if (t >= T.duduk[0]) { // berbalik membelakangi kursi, lalu turun bertumpu: condong ke depan, pinggul mundur ke dudukan
        const u = (t - T.duduk[0]) / (T.duduk[1] - T.duduk[0]), ub = io(u / 0.35), ud = io((u - 0.3) / 0.7);
        r = lerpA(arah(J1, J1.L), 0, ub); x = DEPAN_KURSI[0]; z = DEPAN_KURSI[1] + (KURSI[1] + 0.05 - DEPAN_KURSI[1]) * ud;
        pa = tambah(mixPose(POSES.berdiri, POSES.duduk, ud), { torsoX: 0.42, headX: -0.15, shR: [-0.35, 0, 0], shL: [-0.35, 0, 0] }, Math.sin(Math.PI * cl((u - 0.25) / 0.75)));
        if (u > 1) { pa = POSES.duduk; r = 0; z = KURSI[1] + 0.05; }
      }
      if (t >= T.panggil && t < T.berdiri[0]) { // dipanggil Gelly: mata dulu, lalu kepala, lalu bahu; tatapan ditahan
        const tt = t - T.panggil - 0.25, ke = io(tt / 0.15), kh = E.back(cl((tt - 0.08) / 0.45)), ks = io((tt - 0.22) / 0.6);
        pa = combine(POSES.duduk, { headY: -0.75 * kh, torsoY: -0.28 * ks, headX: -0.04 * kh }); fx.look = -1 * ke * (1 - 0.6 * kh); if (tt > 0 && tt < 0.1) fx.blink = true;
        if (t > T.panggil + 1.2) face = 'senang';
      }
      if (t >= T.berdiri[0]) { // berdiri: condong ke depan, kaki mendorong tubuh naik, sambil tetap menghadap Gelly
        const u = (t - T.berdiri[0]) / (T.berdiri[1] - T.berdiri[0]), ue = io(u);
        const r0 = 0, r1 = arah(J2, 0); r = lerpA(r0, r1, io((u - 0.5) / 0.5)); x = KURSI[0]; z = KURSI[1] + 0.05 + (DEPAN_KURSI[1] - KURSI[1] - 0.05) * io((u - 0.15) / 0.7);
        pa = tambah(mixPose(POSES.duduk, POSES.berdiri, io((u - 0.15) / 0.75)), { torsoX: 0.45, headX: -0.18, shR: [-0.4, 0, 0], shL: [-0.4, 0, 0] }, Math.sin(Math.PI * cl(u / 0.85)));
        pa = combine(pa, { headY: -0.75 * (1 - io(u / 0.6)) }); face = 'senang';
      }
      if (t >= T.jalan2[0]) { const q = (t - T.jalan2[0]) / (T.jalan2[1] - T.jalan2[0]), sj = trap(q) * J2.L; [x, z] = di(J2, sj); r = arah(J2, Math.min(sj, J2.L - 0.01)); pa = q < 1 ? langkahPose(sj, J2.L) : POSES.berdiri; face = 'senang'; }
      aldo.root.position.set(x, 0, z); aldo.root.rotation.y = r; aldo.amp = null; aldo.act(pa, face, t, false, 2, fx);
      // Gelly duduk di kursinya, memanggil Aldo lalu menunggu dengan tenang (tatapan ke Aldo)
      const ga = Math.atan2(x - 0.9, z + 1.9) - (-Math.PI / 2 - 0.4), gy = Math.atan2(Math.sin(ga), Math.cos(ga));
      const bicara = t > T.panggil - 0.1 && t < T.panggil + 0.5;
      gelly.act(combine(POSES.duduk, { headY: Math.max(-0.7, Math.min(0.7, gy * 0.6)), torsoY: Math.max(-0.2, Math.min(0.2, gy * 0.15)) }), t > T.panggil + 1 ? 'senang' : 'senyum', t, bicara, 5, { look: Math.max(-1, Math.min(1, gy * 0.6)) });
      gelly.amp = bicara ? 0.8 * Math.abs(Math.sin((t - T.panggil) * 18)) : null;
      // log posisi kaki (untuk cek meluncur)
      aldo.root.updateMatrixWorld(true); const [a, b] = kaki(aldo); if (globalThis.CEK_KAKI) console.warn('KAKI', t.toFixed(3), a.x.toFixed(4), a.y.toFixed(4), a.z.toFixed(4), b.x.toFixed(4), b.y.toFixed(4), b.z.toFixed(4));
      return 'sore';
    };
  },
}];
export const duration = DUR;
