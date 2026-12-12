// Adegan uji keluwesan (kamera diam): Aldo mendengarkan Gelly, tertawa kecil, menoleh ke meja, mengambil buku, lalu berdiri.
import * as THREE from 'three';
import { SETS } from '../lib/sets.js';
import { CAST, santai } from '../lib/cast.js';
import { POSES, HIP, combine } from '../lib/char.js';
import { toon } from '../lib/core.js';
import { track, denyut, tambah, gesturBicara, gesturDengar, E } from '../lib/luwes.js';
import AMP from './uji_luwes_amp.json' with { type: 'json' };

const DUR = 10.5;
const amp = (t) => AMP[Math.max(0, Math.min(AMP.length - 1, Math.round(t * 30)))] || 0;
const D = POSES.duduk; // { hipsY: 0.5, legR/L: -1.57, kneeR/L: 1.57 }
const ALDO0 = { x: 0.05, z: -2.75, r: 0.3 }, GELLY0 = { x: 1.3, z: -1.6, r: -2.25 };

// ---------- ALDO: tubuh (duduk → condong → berdiri), kepala & mata, lengan kiri (meraih buku), lengan kanan (dorong paha)
const aldoBadan = track([
  [0, { ...D, torsoX: 0.04 }],
  [3.42, { ...D, torsoX: 0.0, bahu: 0.03, stretch: 0.015 }, 'out'],          // tarik napas sebelum tertawa (antisipasi)
  [3.62, { ...D, torsoX: 0.14, bahu: -0.01 }, 'in'],                          // tawa: dorongan 1
  [3.82, { ...D, torsoX: 0.03, bahu: 0.02 }, 'out'],
  [4.0, { ...D, torsoX: 0.11, bahu: -0.01 }, 'in'],                           // dorongan 2 (lebih kecil)
  [4.2, { ...D, torsoX: 0.04, bahu: 0.01 }, 'out'],
  [4.36, { ...D, torsoX: 0.07 }, 'in'],                                        // dorongan 3
  [4.7, { ...D, torsoX: 0.03, bahu: -0.02 }, 'io'],                           // reda, bahu turun lega
  [5.05, { ...D, torsoX: 0.05, torsoY: -0.12 }, 'io'],                         // bahu ikut berputar ke meja (setelah kepala)
  [5.6, { ...D, torsoX: 0.18, torsoY: -0.32, torsoZ: 0.1 }, 'io'],             // condong ke arah buku
  [6.05, { ...D, torsoX: 0.24, torsoY: -0.4, torsoZ: 0.16 }, 'out'],
  [6.3, { ...D, torsoX: 0.2, torsoY: -0.36, torsoZ: 0.12 }, 'io'],             // genggam
  [6.7, { ...D, torsoX: 0.06, torsoY: -0.12, torsoZ: 0.0, bahuR: -0.02 }, 'out'], // angkat buku: tubuh kembali tegak, sedikit menahan berat
  [7.0, { ...D, torsoX: 0.1, torsoY: 0.0 }, 'io'],
  [7.35, { hipsY: 0.5, legR: -1.3, kneeR: 1.9, legL: -1.3, kneeL: 1.9, torsoX: 0.45 }, 'io'],   // antisipasi: kaki ditarik, badan membungkuk
  [7.5, { hipsY: 0.52, legR: -1.2, kneeR: 1.8, legL: -1.2, kneeL: 1.8, torsoX: 0.52, stretch: -0.02 }, 'in'], // menekan
  [8.0, { hipsY: HIP - 0.04, legR: -0.12, kneeR: 0.25, legL: -0.12, kneeL: 0.25, torsoX: 0.18, stretch: 0.02 }, 'out'], // naik
  [8.28, { hipsY: HIP, torsoX: -0.06, stretch: 0.01 }, 'out'],              // tegak, sedikit melewati (follow-through)
  [8.65, { hipsY: HIP - 0.01, torsoX: 0.0, bahu: -0.01 }, 'io'],            // mengendap
  [10.5, { hipsY: HIP - 0.01, torsoX: 0.0 }],
]);
// akar: maju sedikit saat berdiri (berat pindah ke kaki)
const aldoMaju = track([[0, { v: 0 }], [7.5, { v: 0 }], [8.05, { v: 0.3 }, 'out'], [8.4, { v: 0.34 }, 'io']]);
// kepala: mata dulu, kepala menyusul (ease-out + overshoot), bahu belakangan (di aldoBadan)
const aldoKepala = track([
  [0, { headY: 0.0, headX: 0.02 }],
  [3.42, { headY: 0.0, headX: -0.08 }, 'out'],             // tawa: kepala sedikit ke belakang
  [3.62, { headY: 0.0, headX: 0.06 }, 'in'], [3.82, { headY: 0.0, headX: -0.04 }, 'out'], [4.0, { headY: 0.0, headX: 0.05 }, 'in'], [4.3, { headY: 0.0, headX: 0.0 }, 'out'],
  [4.78, { headY: 0.0, headX: 0.02 }],
  [5.12, { headY: -0.74, headX: 0.12 }, 'back'],             // menoleh ke meja (melewati sedikit lalu kembali)
  [5.6, { headY: -0.62, headX: 0.32 }, 'io'],                // menunduk melihat buku
  [6.3, { headY: -0.58, headX: 0.36 }, 'io'],
  [6.75, { headY: -0.2, headX: 0.14 }, 'out'],               // buku terangkat, mata ikut
  [7.3, { headY: 0.0, headX: 0.0 }, 'io'],
  [7.5, { headY: 0.0, headX: -0.32 }, 'io'],                 // kepala tetap memandang ke depan saat membungkuk
  [8.05, { headY: 0.0, headX: -0.08 }, 'io'],
  [8.6, { headY: 0.35, headX: 0.02 }, 'back'],             // berdiri lalu menatap Gelly
  [10.5, { headY: 0.32, headX: 0.02 }],
]);
const aldoMata = track([
  [0, { lx: 0.6, ly: 0 }], [4.7, { lx: 0.6, ly: 0 }], [4.8, { lx: -1, ly: 0.3 }, 'out'], [5.4, { lx: -0.5, ly: 0.8 }, 'io'], [6.3, { lx: -0.4, ly: 0.9 }],
  [6.7, { lx: 0.2, ly: 0.2 }, 'out'], [7.4, { lx: 0, ly: -0.3 }], [8.3, { lx: 0.3, ly: 0 }, 'io'], [10.5, { lx: 0.3, ly: 0 }],
]);
const aldoKanan = track([ // lengan kanan (sisi meja): meraih buku
  [0, { shR: [-0.35, 0, 0.05], elR: -0.85, gripR: 0.2 }],    // tangan di atas paha
  [5.45, { shR: [-0.3, 0, 0.0], elR: -1.05, gripR: 0.1 }, 'io'],  // ditarik sedikit (antisipasi)
  [6.02, { shR: [-0.5, 0.0, -0.75], elR: -0.2, gripR: -0.2 }, 'out'], // meraih, jari terbuka
  [6.18, { shR: [-0.48, 0.0, -0.72], elR: -0.24, gripR: 0.85 }, 'out'],  // jari menggenggam
  [6.32, { shR: [-0.45, 0.0, -0.66], elR: -0.3, gripR: 0.9 }, 'io'],    // menahan berat (turun sedikit)
  [6.8, { shR: [-0.65, 0, -0.12], elR: -1.45, gripR: 0.9 }, 'out'],     // buku dibawa ke dada
  [7.4, { shR: [-0.55, 0, -0.1], elR: -1.55, gripR: 0.9 }, 'io'],
  [8.1, { shR: [-0.45, 0, -0.08], elR: -1.5, gripR: 0.9 }, 'io'],
  [8.5, { shR: [-0.5, 0, -0.1], elR: -1.45, gripR: 0.9 }, 'back'],
  [10.5, { shR: [-0.5, 0, -0.1], elR: -1.45, gripR: 0.9 }],
]);
const aldoKiri = track([ // lengan kiri: ke perut saat tertawa, bertumpu ke paha saat berdiri
  [0, { shL: [-0.35, 0, -0.05], elL: -0.85, gripL: 0.2 }],
  [3.45, { shL: [-0.4, 0, -0.05], elL: -0.9 }], [3.65, { shL: [-0.55, 0, -0.12], elL: -1.15, gripL: 0.5 }, 'out'], [4.6, { shL: [-0.35, 0, -0.05], elL: -0.85, gripL: 0.2 }, 'io'],
  [7.2, { shL: [-0.35, 0, -0.05], elL: -0.85 }],
  [7.45, { shL: [-0.75, 0, -0.12], elL: -0.25, gripL: 0.1 }, 'io'],
  [8.0, { shL: [-0.1, 0, 0.05], elL: -0.35 }, 'out'],
  [8.45, { shL: [0.06, 0, 0.08], elL: -0.12 }, 'back'],
  [10.5, { shL: [0.02, 0, 0.08], elL: -0.12 }],
]);
const aldoWajah = (t) => {
  if (t > 3.48 && t < 4.65) return { e: 'senang', x: { mouth: 'open_smile', eyes: 'happy', ...(Math.floor((t - 3.48) / 0.19) % 2 ? { mouth: 'smile' } : {}) } };
  if (t >= 4.65 && t < 5.2) return { e: 'senyum', x: {} };
  if (t >= 5.2 && t < 6.75) return { e: 'fokus', x: { eyes: 'down' } };
  if (t >= 7.3 && t < 8.1) return { e: 'fokus', x: { eyes: 'open' } };
  if (t >= 8.4) return { e: 'senyum', x: {} };
  if (t > 2.85 && t < 3.45) return { e: 'senyum', x: { brows: 'raised' } }; // pertanyaan → alis naik (reaksi)
  return { e: 'senyum', x: {} };
};

// ---------- GELLY: berbicara (gestur dari ketukan kata), lalu bereaksi
const beatsG = [{ t: 0.72, kuat: 0.7 }, { t: 1.42, kuat: 0.4 }, { t: 1.98, kuat: 0.8, tangan: true }, { t: 2.42, kuat: 0.3 }, { t: 2.92, kuat: 0.8, tanya: true }];
const gellyBadan = track([
  [0, { hipsXp: 0.0, hipsZ_rot: 0.0, torsoZ: 0.0 }],
  [0.55, { hipsXp: 0.03, hipsZ_rot: 0.03, torsoZ: -0.03 }, 'io'],     // pindah tumpuan sebelum bicara
  [3.4, { hipsXp: 0.03, hipsZ_rot: 0.03, torsoZ: -0.03 }],
  [3.75, { hipsXp: 0.0, torsoX: -0.04, bahu: 0.01 }, 'out'],         // ikut tersenyum, badan sedikit mundur
  [4.6, { hipsXp: 0.0, torsoX: 0.0 }, 'io'],
  [5.6, { hipsXp: 0.0, torsoX: 0.05 }, 'io'],                        // ikut melirik ke buku
  [7.45, { torsoX: 0.03 }],
  [7.9, { torsoX: -0.05, hipsXp: -0.02 }, 'out'],                    // Aldo berdiri: sedikit mundur memberi ruang
  [8.6, { torsoX: 0.0, hipsXp: -0.01 }, 'io'],
  [10.5, { torsoX: 0.0, hipsXp: -0.01 }],
]);
const gellyKepala = track([
  [0, { headY: 0.0, headX: 0.0 }], [3.6, { headY: 0.0, headX: 0.0 }], [3.85, { headY: 0.0, headX: -0.05, headZ: 0.06 }, 'out'], [4.6, { headY: 0.0, headZ: 0.0 }, 'io'],
  [5.0, { headY: 0.0 }], [5.4, { headY: -0.22, headX: 0.12 }, 'io'], [6.8, { headY: -0.12, headX: 0.05 }, 'io'], [7.6, { headY: 0.0, headX: -0.06 }, 'io'], [8.6, { headY: 0.0, headX: -0.08 }, 'io'], [10.5, { headY: 0.0, headX: -0.08 }],
]);
const gellyMata = track([[0, { lx: 0.25, ly: 0 }], [4.95, { lx: 0.25, ly: 0 }], [5.1, { lx: 0.7, ly: 0.5 }, 'out'], [6.8, { lx: 0.4, ly: 0.3 }], [7.6, { lx: 0.1, ly: -0.3 }, 'io'], [10.5, { lx: 0.1, ly: -0.2 }]]);
const gellyWajah = (t) => {
  if (t < 3.35) return { e: t > 2.8 ? 'curiga' : 'senyum', x: t > 2.8 ? { brows: 'raised' } : {} };
  if (t < 4.7) return { e: 'senang', x: { mouth: 'smile' } };
  if (t > 7.45 && t < 8.0) return { e: 'kaget', x: { mouth: 'smile' } };
  return { e: 'senyum', x: {} };
};

export const shots = [{
  t0: 0, t1: DUR,
  build(S) {
    SETS.kamar(S.scene, { sore: true });
    const kursi = S.scene.getObjectByName('kursiBelajar'); kursi.position.set(ALDO0.x, 0, ALDO0.z); kursi.rotation.y = ALDO0.r;
    const buku = new THREE.Group(); buku.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.045, 0.22), toon('#2d7dd2'))); const hal = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.2), toon('#fdfdf5')); hal.position.x = 0.012; buku.add(hal);
    buku.children.forEach(m => m.castShadow = true); S.scene.add(buku);
    const aldo = CAST.aldo(santai('aldo')), gelly = CAST.gelly(santai('gelly'));
    S.add(aldo, [ALDO0.x, 0, ALDO0.z], ALDO0.r); S.add(gelly, [GELLY0.x, 0, GELLY0.z], GELLY0.r);
    S.camMove(0, { pos: [0.75, 1.45, 2.7], look: [0.55, 1.0, -2.2], fov: 52 }); // KAMERA DIAM
    const BUKU_MEJA = new THREE.Vector3(-0.7, 0.985, -3.0);
    return (lt, k, t) => {
      // ALDO
      const v = aldoMaju(t).v; aldo.root.position.set(ALDO0.x + Math.sin(ALDO0.r) * v, 0, ALDO0.z + Math.cos(ALDO0.r) * v);
      let pa = combine(aldoBadan(t), aldoKepala(t), aldoKiri(t), aldoKanan(t));
      pa = tambah(pa, gesturDengar(t, [2.0, 3.3]), 1);
      const mA = aldoMata(t), wA = aldoWajah(t);
      aldo.amp = null; aldo.act(pa, wA.e, t, false, 2, { look: mA.lx, lookY: mA.ly, ...wA.x, blink: t > 4.76 && t < 4.86 });
      // buku: di meja sampai tergenggam, lalu ikut tangan kiri
      const tangan = aldo.handOf(-1);
      if (t < 6.16) { if (buku.parent !== S.scene) S.scene.add(buku); buku.position.copy(BUKU_MEJA); buku.rotation.set(0, 0.25, 0); }
      else { if (buku.parent !== tangan) tangan.add(buku); buku.position.set(-0.02, -0.13, 0.08); buku.rotation.set(0.15, Math.PI / 2, -1.35); }
      // GELLY
      let pg = combine(gellyBadan(t), gellyKepala(t));
      pg = tambah(pg, gesturBicara(t, beatsG, { tangan: 'R' }), 1);
      const mG = gellyMata(t), wG = gellyWajah(t), bicara = t > 0.62 && t < 3.35;
      gelly.amp = amp(t); gelly.act(pg, wG.e, t, bicara, 5, { look: mG.lx, lookY: mG.ly, ...wG.x });
      return 'sore';
    };
  },
}];
export const duration = DUR;
